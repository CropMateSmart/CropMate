// ============================================================
//  ESP32 Plant Watering System — WiFi + WebSocket
//  - One soil sensor + one relay per device (scalable: 1 device = 1 field)
//  - Auto irrigation OFF by default (manual until app enables auto)
//  - Calibrated soil % (dry = low %, wet = high %)
//  - Short pulse watering to avoid over-watering
// ============================================================

#include <WiFi.h>
#include <WebServer.h>
#include <ESPmDNS.h>
#include <WebSocketsServer.h>
#include <ArduinoJson.h>
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <DHT.h>

const char* WIFI_SSID = "DIVIN";
const char* WIFI_PASS = "12345678";

const char* DEVICE_PASSWORD = "112233";
const char* DEVICE_ID       = "ESP32-02";
const char* DEVICE_NAME     = "Plant Watering System";

const uint16_t WS_PORT   = 81;
const uint16_t HTTP_PORT = 80;

// One soil sensor + one relay per device (the former Zone 2 hardware).
#define SOIL_PIN      35
#define DHT_PIN       13
#define RELAY_PIN     27

// Set true if your relay module turns ON when the pin is LOW (common blue modules).
#define RELAY_ACTIVE_LOW  true

// Calibrate this sensor: dry air / wet soil ADC from Serial "Soil raw=".
// Higher ADC = drier probe for typical capacitive sensors.
#define SOIL_DRY_ADC  3200
#define SOIL_WET_ADC  1400

// How many ADC samples to average per sensor (reduces noise / crosstalk).
#define SOIL_ADC_SAMPLES  12
#define SOIL_ADC_SETTLE_MS 5

#define MOISTURE_START_BELOW_DEFAULT  35
#define MOISTURE_STOP_ABOVE_DEFAULT   45
#define PULSE_DURATION_MS_DEFAULT     2500
#define PULSE_COOLDOWN_MS_DEFAULT     15000
#define PULSE_DURATION_MS_MIN         1000
#define PULSE_DURATION_MS_MAX         8000

// Sensor read + WebSocket push cadence (app + LCD values stay in sync).
#define READ_INTERVAL    1000
// LCD page flip only (soil view <-> climate/pumps). Values refresh every READ_INTERVAL.
#define SCREEN_INTERVAL  5000

LiquidCrystal_I2C lcd(0x27, 16, 2);
DHT dht(DHT_PIN, DHT11);
WebServer httpServer(HTTP_PORT);
WebSocketsServer webSocket(WS_PORT);

bool clientAuthenticated[WEBSOCKETS_SERVER_CLIENT_MAX] = {false};
bool webSocketStarted = false;
bool wifiConnected = false;

unsigned long lastRead   = 0;
unsigned long lastScreen = 0;
bool showScreen1 = true;

int   soilPct   = 0;
float temp      = 0;
float humidity  = 0;
bool  dhtOk     = false;
bool  pumpOn    = false;

// false = manual (default). true = auto irrigation enabled by user.
bool autoIrrigationEnabled = false;

int moistureStartBelow = MOISTURE_START_BELOW_DEFAULT;
int moistureStopAbove  = MOISTURE_STOP_ABOVE_DEFAULT;
unsigned long pulseDurationMs = PULSE_DURATION_MS_DEFAULT;
unsigned long pulseCooldownMs = PULSE_COOLDOWN_MS_DEFAULT;

unsigned long pumpPulseEnd = 0;
unsigned long pumpLastPulseStart = 0;

// ============================================================
//  Relay helpers
// ============================================================
void writeRelayPin(int pin, bool on) {
#if RELAY_ACTIVE_LOW
  digitalWrite(pin, on ? LOW : HIGH);
#else
  digitalWrite(pin, on ? HIGH : LOW);
#endif
}

void setPump(bool on) {
  pumpOn = on;
  writeRelayPin(RELAY_PIN, on);
  if (!on) pumpPulseEnd = 0;
}

int soilPercentFromADC(int raw, int dryAdc, int wetAdc) {
  if (dryAdc == wetAdc) return 0;
  int pct = map(raw, dryAdc, wetAdc, 0, 100);
  return constrain(pct, 0, 100);
}

// Read soil ADC pin with settle delay + averaging.
int readSoilADC(int pin) {
  analogRead(pin);                 // discard first sample (mux settle)
  delay(SOIL_ADC_SETTLE_MS);
  long sum = 0;
  for (int i = 0; i < SOIL_ADC_SAMPLES; i++) {
    sum += analogRead(pin);
    delay(1);
  }
  return (int)(sum / SOIL_ADC_SAMPLES);
}

void startPumpPulse() {
  unsigned long now = millis();
  unsigned long duration = constrain(pulseDurationMs, PULSE_DURATION_MS_MIN, PULSE_DURATION_MS_MAX);
  setPump(true);
  pumpPulseEnd = now + duration;
  pumpLastPulseStart = now;
  Serial.printf("Pump pulse started (%lu ms)\n", duration);
}

void tickPumpPulses() {
  unsigned long now = millis();
  if (pumpOn && pumpPulseEnd > 0 && now >= pumpPulseEnd) {
    setPump(false);
    Serial.println("Pump pulse finished");
  }
}

bool pumpPulseJustEnded() {
  static bool prevOn = false;
  bool ended = prevOn && !pumpOn;
  prevOn = pumpOn;
  return ended;
}

bool canStartPulse(unsigned long lastPulseStart) {
  if (lastPulseStart == 0) return true;
  return (millis() - lastPulseStart) >= pulseCooldownMs;
}

void manageAutoIrrigation() {
  if (!autoIrrigationEnabled) return;

  if (soilPct >= moistureStopAbove) {
    if (pumpOn) setPump(false);
    return;
  }

  if (soilPct < moistureStartBelow && !pumpOn && canStartPulse(pumpLastPulseStart)) {
    startPumpPulse();
  }
}

// ============================================================
//  HTTP / WebSocket
// ============================================================
void handleDeviceInfo() {
  StaticJsonDocument<200> doc;
  doc["deviceId"] = DEVICE_ID;
  doc["deviceName"] = DEVICE_NAME;
  doc["type"] = "ESP32";
  doc["wsPort"] = WS_PORT;
  doc["requiresAuth"] = true;

  String response;
  serializeJson(doc, response);
  httpServer.sendHeader("Access-Control-Allow-Origin", "*");
  httpServer.send(200, "application/json", response);
}

void handleCors() {
  httpServer.sendHeader("Access-Control-Allow-Origin", "*");
  httpServer.sendHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  httpServer.sendHeader("Access-Control-Allow-Headers", "Content-Type");
  httpServer.send(204);
}

void startHTTPServer() {
  httpServer.on("/device-info", HTTP_GET, handleDeviceInfo);
  httpServer.on("/device-info", HTTP_OPTIONS, handleCors);
  httpServer.begin();
  Serial.println("HTTP server started on port 80");
}

void buildSensorDoc(JsonDocument &doc) {
  doc["type"] = "sensor_data";
  doc["deviceId"] = DEVICE_ID;
  if (dhtOk) {
    doc["temperature"] = (double)temp;
    doc["humidity"] = (double)humidity;
  } else {
    doc["temperature"] = nullptr;
    doc["humidity"] = nullptr;
  }
  doc["soil"] = soilPct;
  doc["pump"] = pumpOn;
  doc["irrigationMode"] = autoIrrigationEnabled ? "auto" : "manual";
  doc["moistureThreshold"] = moistureStartBelow;
  doc["moistureTarget"] = moistureStopAbove;
  doc["pulseDurationMs"] = pulseDurationMs;
  doc["pulseCooldownMs"] = pulseCooldownMs;
  doc["timestamp"] = millis();
}

// Refresh LCD numbers every sensor cycle so phone + LCD show the same live values.
// Page layout still flips on SCREEN_INTERVAL only.
void updateLcdDisplay(bool forceClear) {
  if (forceClear) lcd.clear();

  if (showScreen1) {
    lcd.setCursor(0, 0);
    lcd.print("Soil: ");
    lcd.print(soilPct);
    lcd.print("%       ");

    lcd.setCursor(0, 1);
    lcd.print("Pump: ");
    lcd.print(pumpOn ? "ON " : "OFF");
    lcd.print(autoIrrigationEnabled ? " Auto " : " Man  ");
  } else {
    lcd.setCursor(0, 0);
    if (dhtOk) {
      lcd.print("T:");
      lcd.print(temp, 1);
      lcd.print("C H:");
      lcd.print((int)humidity);
      lcd.print("%  ");
    } else {
      lcd.print("T:err  H:err   ");
    }

    lcd.setCursor(0, 1);
    lcd.print("Pump:");
    lcd.print(pumpOn ? "ON " : "OFF");
    lcd.print(autoIrrigationEnabled ? " Auto" : " Man ");
  }
}

void broadcastToClient(uint8_t num) {
  if (!clientAuthenticated[num]) return;
  StaticJsonDocument<384> doc;
  buildSensorDoc(doc);
  char buf[384];
  serializeJson(doc, buf);
  webSocket.sendTXT(num, buf);
}

void broadcastJSON() {
  if (!webSocketStarted) return;
  StaticJsonDocument<384> doc;
  buildSensorDoc(doc);
  char buf[384];
  serializeJson(doc, buf);

  for (uint8_t i = 0; i < WEBSOCKETS_SERVER_CLIENT_MAX; i++) {
    if (clientAuthenticated[i]) {
      webSocket.sendTXT(i, buf);
    }
  }
}

void applyIrrigationSettings(JsonDocument &doc) {
  if (doc.containsKey("moistureThreshold")) {
    moistureStartBelow = constrain(doc["moistureThreshold"].as<int>(), 10, 80);
  }
  if (doc.containsKey("moistureTarget")) {
    moistureStopAbove = constrain(doc["moistureTarget"].as<int>(), moistureStartBelow + 3, 95);
  }
  if (doc.containsKey("pulseDurationMs")) {
    pulseDurationMs = constrain(doc["pulseDurationMs"].as<unsigned long>(), PULSE_DURATION_MS_MIN, PULSE_DURATION_MS_MAX);
  }
  if (doc.containsKey("pulseCooldownMs")) {
    pulseCooldownMs = constrain(doc["pulseCooldownMs"].as<unsigned long>(), 5000UL, 120000UL);
  }
  Serial.printf("Settings: start<%d%% stop>=%d%% pulse=%lums cooldown=%lums\n",
    moistureStartBelow, moistureStopAbove, pulseDurationMs, pulseCooldownMs);
}

void webSocketEvent(uint8_t num, WStype_t type, uint8_t * payload, size_t length) {
  switch (type) {
    case WStype_DISCONNECTED:
      clientAuthenticated[num] = false;
      break;

    case WStype_CONNECTED: {
      clientAuthenticated[num] = false;
      StaticJsonDocument<100> doc;
      doc["type"] = "auth_required";
      doc["message"] = "Please authenticate";
      char buf[100];
      serializeJson(doc, buf);
      webSocket.sendTXT(num, buf);
      break;
    }

    case WStype_TEXT: {
      StaticJsonDocument<384> doc;
      if (deserializeJson(doc, payload)) break;

      const char* msgType = doc["type"];
      if (msgType == nullptr) break;

      if (strcmp(msgType, "auth") == 0) {
        const char* password = doc["password"];
        if (password != nullptr && strcmp(password, DEVICE_PASSWORD) == 0) {
          clientAuthenticated[num] = true;
          StaticJsonDocument<150> response;
          response["type"] = "auth_success";
          response["deviceId"] = DEVICE_ID;
          response["deviceName"] = DEVICE_NAME;
          char buf[150];
          serializeJson(response, buf);
          webSocket.sendTXT(num, buf);
          broadcastToClient(num);
        } else {
          StaticJsonDocument<100> response;
          response["type"] = "auth_failed";
          char buf[100];
          serializeJson(response, buf);
          webSocket.sendTXT(num, buf);
        }
        break;
      }

      if (!clientAuthenticated[num]) break;

      if (strcmp(msgType, "irrigation_mode") == 0) {
        const char* mode = doc["mode"];
        bool wantAuto = (mode != nullptr && strcmp(mode, "auto") == 0);
        autoIrrigationEnabled = wantAuto;
        if (!wantAuto) {
          setPump(false);
        }
        Serial.printf("Irrigation mode: %s\n", wantAuto ? "auto" : "manual");
        broadcastToClient(num);
        break;
      }

      if (strcmp(msgType, "irrigation_settings") == 0) {
        applyIrrigationSettings(doc);
        broadcastToClient(num);
        break;
      }

      if (strcmp(msgType, "pump_control") == 0) {
        if (autoIrrigationEnabled) {
          Serial.println("Manual pump ignored — auto irrigation is enabled");
          break;
        }
        bool state = doc["state"] | false;
        if (state) {
          startPumpPulse();
        } else {
          setPump(false);
        }
        broadcastToClient(num);
        break;
      }

      if (strcmp(msgType, "pump_pulse") == 0) {
        if (autoIrrigationEnabled) break;
        if (doc.containsKey("duration_ms")) {
          pulseDurationMs = constrain(doc["duration_ms"].as<unsigned long>(), PULSE_DURATION_MS_MIN, PULSE_DURATION_MS_MAX);
        }
        startPumpPulse();
        broadcastToClient(num);
        break;
      }
      break;
    }
  }
}

void startWebSocket() {
  if (!webSocketStarted) {
    webSocket.begin();
    webSocket.onEvent(webSocketEvent);
    webSocketStarted = true;
  }
}

void connectWiFi() {
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASS);
  unsigned long start = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - start < 15000UL) {
    delay(250);
  }

  if (WiFi.status() == WL_CONNECTED) {
    wifiConnected = true;
    if (MDNS.begin(DEVICE_ID)) {
      MDNS.addService("http", "tcp", HTTP_PORT);
      MDNS.addService("ws", "tcp", WS_PORT);
    }
    startHTTPServer();
    startWebSocket();
  } else {
    wifiConnected = false;
  }
}

void setup() {
  Serial.begin(115200);
  delay(500);
  Serial.println("\n=== ESP32 Plant Watering ===");

  pinMode(RELAY_PIN, OUTPUT);
  writeRelayPin(RELAY_PIN, false);

  analogReadResolution(12);
  analogSetPinAttenuation(SOIL_PIN, ADC_11db);

  dht.begin();
  lcd.init();
  lcd.backlight();
  lcd.setCursor(0, 0);
  lcd.print(" Plant Watering ");
  lcd.setCursor(0, 1);
  lcd.print("  System Ready  ");
  delay(1500);
  lcd.clear();

  connectWiFi();
  lastRead = millis();
  lastScreen = millis();

  Serial.println("Auto irrigation OFF by default — enable from app.");
}

void loop() {
  if (WiFi.status() != WL_CONNECTED) {
    static unsigned long lastTry = 0;
    if (millis() - lastTry > 5000UL) {
      lastTry = millis();
      WiFi.disconnect();
      WiFi.begin(WIFI_SSID, WIFI_PASS);
    }
  } else {
    if (webSocketStarted) webSocket.loop();
    httpServer.handleClient();
  }

  tickPumpPulses();
  if (pumpPulseJustEnded()) {
    broadcastJSON();
    updateLcdDisplay(false);
  }

  if (millis() - lastRead >= READ_INTERVAL) {
    lastRead = millis();

    int soilRaw = readSoilADC(SOIL_PIN);
    float t = dht.readTemperature();
    float h = dht.readHumidity();
    if (!isnan(t) && !isnan(h)) {
      temp = t;
      humidity = h;
      dhtOk = true;
    } else {
      dhtOk = false;
    }

    soilPct = soilPercentFromADC(soilRaw, SOIL_DRY_ADC, SOIL_WET_ADC);

    if (autoIrrigationEnabled) {
      manageAutoIrrigation();
    }

    Serial.printf("Soil raw=%d pct=%d%% | pump=%s | mode=%s\n",
      soilRaw, soilPct, pumpOn ? "ON" : "OFF", autoIrrigationEnabled ? "auto" : "manual");

    // Same payload to phone + same numbers on LCD every second.
    broadcastJSON();
    updateLcdDisplay(false);
  }

  if (millis() - lastScreen >= SCREEN_INTERVAL) {
    lastScreen = millis();
    showScreen1 = !showScreen1;
    updateLcdDisplay(true);
  }
}
