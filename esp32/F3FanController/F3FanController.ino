#include <Arduino.h>
#include <ESPmDNS.h>
#include <LittleFS.h>
#include <WebServer.h>
#include <WiFi.h>

const char *WIFI_SSID = "YOUR_WIFI_NAME";
const char *WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";
const char *HOSTNAME = "f3-fan";

// This pin map assumes a classic ESP32-WROOM DevKit. Confirm your board before use.
constexpr uint8_t POWER_PIN = 16;
constexpr uint8_t SPEED_UP_PIN = 17;
constexpr uint8_t SPEED_DOWN_PIN = 18;
constexpr uint8_t SWING_PIN = 19;
constexpr uint8_t TIMER_PIN = 21;
constexpr uint8_t LIGHT_PIN = 22;

// Keep false until each output is connected through an isolated PhotoMOS relay
// across the matching factory button and verified with the fan disconnected.
constexpr bool BUTTON_OUTPUTS_ENABLED = false;
constexpr uint16_t BUTTON_PRESS_MS = 120;

struct ButtonOutput {
  const char *name;
  uint8_t pin;
};

const ButtonOutput BUTTONS[] = {
    {"power", POWER_PIN},
    {"speedUp", SPEED_UP_PIN},
    {"speedDown", SPEED_DOWN_PIN},
    {"swing", SWING_PIN},
    {"timer", TIMER_PIN},
    {"light", LIGHT_PIN},
};

WebServer server(80);

void sendJson(int status, const String &body) {
  server.sendHeader("Cache-Control", "no-store");
  server.send(status, "application/json; charset=utf-8", body);
}

void handleStatus() {
  String body = "{\"device\":\"F3 ESP32\",\"outputsEnabled\":";
  body += BUTTON_OUTPUTS_ENABLED ? "true" : "false";
  body += ",\"stateFeedback\":false}";
  sendJson(200, body);
}

void handleButton() {
  if (!BUTTON_OUTPUTS_ENABLED) {
    sendJson(503, "{\"error\":\"Button outputs are disabled until isolated wiring is verified.\"}");
    return;
  }

  if (!server.hasArg("button")) {
    sendJson(400, "{\"error\":\"Missing button name.\"}");
    return;
  }

  const String requested = server.arg("button");
  for (const ButtonOutput &button : BUTTONS) {
    if (requested == button.name) {
      digitalWrite(button.pin, HIGH);
      delay(BUTTON_PRESS_MS);
      digitalWrite(button.pin, LOW);
      sendJson(200, "{\"ok\":true,\"button\":\"" + requested + "\"}");
      return;
    }
  }

  sendJson(400, "{\"error\":\"Unknown button name.\"}");
}

void serveIndex() {
  File file = LittleFS.open("/index.html", "r");
  if (!file) {
    server.send(500, "text/plain; charset=utf-8", "Missing LittleFS /index.html");
    return;
  }
  server.streamFile(file, "text/html; charset=utf-8");
  file.close();
}

void serveAsset(const char *path, const char *contentType) {
  File file = LittleFS.open(path, "r");
  if (!file) {
    server.send(404, "text/plain; charset=utf-8", "File not found");
    return;
  }
  server.streamFile(file, contentType);
  file.close();
}

void setup() {
  Serial.begin(115200);
  for (const ButtonOutput &button : BUTTONS) {
    pinMode(button.pin, OUTPUT);
    digitalWrite(button.pin, LOW);
  }

  if (!LittleFS.begin(false)) {
    Serial.println("LittleFS mount failed");
    while (true) {
      delay(1000);
    }
  }

  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("Connecting to Wi-Fi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println();
  Serial.print("Fan control page: http://");
  Serial.println(WiFi.localIP());

  if (MDNS.begin(HOSTNAME)) {
    Serial.printf("mDNS page: http://%s.local\n", HOSTNAME);
  }

  server.on("/", HTTP_GET, serveIndex);
  server.on("/styles.css", HTTP_GET, []() { serveAsset("/styles.css", "text/css; charset=utf-8"); });
  server.on("/app.js", HTTP_GET, []() { serveAsset("/app.js", "application/javascript; charset=utf-8"); });
  server.on("/api/status", HTTP_GET, handleStatus);
  server.on("/api/button", HTTP_POST, handleButton);
  server.onNotFound([]() { server.send(404, "text/plain; charset=utf-8", "Not found"); });
  server.begin();
}

void loop() {
  server.handleClient();
}
