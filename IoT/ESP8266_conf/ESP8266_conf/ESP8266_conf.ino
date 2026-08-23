// ============================================================
//  ESP32 Plant Watering System — WiFi + WebSocket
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

#define SOIL1_PIN     34
#define SOIL2_PIN     35
#define DHT_PIN       13
#define RELAY1_PIN    26
#define RELAY2_PIN    27

// Set true if your relay module turns ON when the pin is LOW (common blue modules).
#define RELAY_ACTIVE_LOW  true

// Calibrate per zone: read ADC in dry air/soil and fully wet soil, then update.
// Higher ADC = drier probe for typical capacitive sensors.
#define SOIL1_DRY_ADC  3200
#define SOIL1_WET_ADC  1400
#define SOIL2_DRY_ADC  3200
#define SOIL2_WET_ADC  1400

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

int   soil1Pct  = 0;
int   soil2Pct  = 0;
float temp      = 0;
float humidity  = 0;
bool  dhtOk     = false;
bool  pump1On   = false;
bool  pump2On   = false;

// false = manual (default). true = auto irrigation enabled by user.
bool autoIrrigationEnabled = false;

int moistureStartBelow = MOISTURE_START_BELOW_DEFAULT;
int moistureStopAbove  = MOISTURE_STOP_ABOVE_DEFAULT;
unsigned long pulseDurationMs = PULSE_DURATION_MS_DEFAULT;
unsigned long pulseCooldownMs = PULSE_COOLDOWN_MS_DEFAULT;

unsigned long pump1PulseEnd = 0;
unsigned long pump2PulseEnd = 0;
unsigned long pump1LastPulseStart = 0;
unsigned long pump2LastPulseStart = 0;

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

void setPump1(bool on) {
  pump1On = on;
  writeRelayPin(RELAY1_PIN, on);
  if (!on) pump1PulseEnd = 0;
}

void setPump2(bool on) {
  pump2On = on;
  writeRelayPin(RELAY2_PIN, on);
  if (!on) pump2PulseEnd = 0;
}

int soilPercentFromADC(int raw, int dryAdc, int wetAdc) {
  if (dryAdc == wetAdc) return 0;
  int pct = map(raw, dryAdc, wetAdc, 0, 100);
  return constrain(pct, 0, 100);
}

void startPumpPulse(int pump) {
  unsigned long now = millis();
  unsigned long duration = constrain(pulseDurationMs, PULSE_DURATION_MS_MIN, PULSE_DURATION_MS_MAX);

  if (pump == 1) {
    setPump1(true);
    pump1PulseEnd = now + duration;
    pump1LastPulseStart = now;
    Serial.printf("Pump 1 pulse started (%lu ms)\n", duration);
  } else if (pump == 2) {
    setPump2(true);
    pump2PulseEnd = now + duration;
    pump2LastPulseStart = now;
    Serial.printf("Pump 2 pulse started (%lu ms)\n", duration);
  }
}

void tickPumpPulses() {
  unsigned long now = millis();
  if (pump1On && pump1PulseEnd > 0 && now >= pump1PulseEnd) {
    setPump1(false);
    Serial.println("Pump 1 pulse finished");
  }
  if (pump2On && pump2PulseEnd > 0 && now >= pump2PulseEnd) {
    setPump2(false);
    Serial.println("Pump 2 pulse finished");
  }
}

bool pumpPulseJustEnded() {
  // Called after tickPumpPulses — detect if pumps just turned off this cycle.
  static bool prev1 = false;
  static bool prev2 = false;
  bool ended = (prev1 && !pump1On) || (prev2 && !pump2On);
  prev1 = pump1On;
  prev2 = pump2On;
  return ended;
}

bool canStartPulse(unsigned long lastPulseStart) {
  if (lastPulseStart == 0) return true;
  return (millis() - lastPulseStart) >= pulseCooldownMs;
}

void manageAutoZone(int pump, int moisturePct, unsigned long &lastPulseStart, bool pumpOn) {
  if (!autoIrrigationEnabled) return;

  if (moisturePct >= moistureStopAbove) {
    if (pump == 1 && pump1On) setPump1(false);
    if (pump == 2 && pump2On) setPump2(false);
    return;
  }

  if (moisturePct < moistureStartBelow && !pumpOn && canStartPulse(lastPulseStart)) {
    startPumpPulse(pump);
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
  doc["soil"] = min(soil1Pct, soil2Pct);
  doc["soil1"] = soil1Pct;
  doc["soil2"] = soil2Pct;
  doc["pump1"] = pump1On;
  doc["pump2"] = pump2On;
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
    lcd.print("Soil 1: ");
    lcd.print(soil1Pct);
    lcd.print("%   ");

    lcd.setCursor(0, 1);
    lcd.print("Soil 2: ");
    lcd.print(soil2Pct);
    lcd.print("%   ");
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
    lcd.print("P1:");
    lcd.print(pump1On ? "ON " : "OFF");
    lcd.print(" P2:");
    lcd.print(pump2On ? "ON " : "OFF");
    lcd.print(autoIrrigationEnabled ? " A" : " M");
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
          setPump1(false);
          setPump2(false);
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
        int pump = doc["pump"] | 0;
        bool state = doc["state"] | false;
        if (state) {
          startPumpPulse(pump);
        } else {
          if (pump == 1) setPump1(false);
          if (pump == 2) setPump2(false);
        }
        broadcastToClient(num);
        break;
      }

      if (strcmp(msgType, "pump_pulse") == 0) {
        if (autoIrrigationEnabled) break;
        int pump = doc["pump"] | 0;
        if (doc.containsKey("duration_ms")) {
          pulseDurationMs = constrain(doc["duration_ms"].as<unsigned long>(), PULSE_DURATION_MS_MIN, PULSE_DURATION_MS_MAX);
        }
        startPumpPulse(pump);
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

  pinMode(RELAY1_PIN, OUTPUT);
  pinMode(RELAY2_PIN, OUTPUT);
  writeRelayPin(RELAY1_PIN, false);
  writeRelayPin(RELAY2_PIN, false);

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

    int soil1Raw = analogRead(SOIL1_PIN);
    int soil2Raw = analogRead(SOIL2_PIN);
    float t = dht.readTemperature();
    float h = dht.readHumidity();
    if (!isnan(t) && !isnan(h)) {
      temp = t;
      humidity = h;
      dhtOk = true;
    } else {
      dhtOk = false;
    }

    soil1Pct = soilPercentFromADC(soil1Raw, SOIL1_DRY_ADC, SOIL1_WET_ADC);
    soil2Pct = soilPercentFromADC(soil2Raw, SOIL2_DRY_ADC, SOIL2_WET_ADC);

    if (autoIrrigationEnabled) {
      manageAutoZone(1, soil1Pct, pump1LastPulseStart, pump1On);
      manageAutoZone(2, soil2Pct, pump2LastPulseStart, pump2On);
    }

    Serial.printf("S1 raw=%d pct=%d%% | S2 raw=%d pct=%d%% | mode=%s\n",
      soil1Raw, soil1Pct, soil2Raw, soil2Pct, autoIrrigationEnabled ? "auto" : "manual");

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
