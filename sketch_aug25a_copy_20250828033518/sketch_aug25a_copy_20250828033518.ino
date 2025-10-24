#include <LiquidCrystal_I2C.h>
#include <DHT.h>
#include <WiFi.h>
#include <HTTPClient.h>

// configuración del LCD
int lcdColumns = 16;
int lcdRows = 2;
LiquidCrystal_I2C lcd(0x27, lcdColumns, lcdRows);

// configuración del DHT22
#define DHTPIN 23       // pin donde conectas el DHT22
#define DHTTYPE DHT22
DHT dht(DHTPIN, DHTTYPE);

// Configuración WiFi
const char* WIFI_SSID = "Pension63";           // <-- Cambia por tu SSID
const char* WIFI_PASS = "LaPension2024.";       // <-- Cambia por tu contraseña

// URL del backend: usa la IP local de tu PC (no "localhost")
// Ejemplo: http://192.168.1.50:8080/api/mediciones/guardar
const char* SERVER_URL = "http://192.168.40.133:8080/api/mediciones/guardar"; // <-- Cambia la IP

unsigned long lastPostMs = 0;
const unsigned long postIntervalMs = 10000; // enviar cada 10 segundos

void connectWiFi() {
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASS);

  lcd.clear();
  lcd.setCursor(0, 0);
  lcd.print("Conectando WiFi");

  unsigned long start = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - start < 20000) {
    delay(500);
    lcd.print(".");
  }

  lcd.clear();
  if (WiFi.status() == WL_CONNECTED) {
    lcd.setCursor(0, 0);
    lcd.print("WiFi OK:");
    lcd.setCursor(0, 1);
    lcd.print(WiFi.localIP());
  } else {
    lcd.setCursor(0, 0);
    lcd.print("WiFi fallo");
  }
}

bool postMedicion(float temperatura, float humedad) {
  if (WiFi.status() != WL_CONNECTED) return false;

  HTTPClient http;
  http.begin(SERVER_URL);
  http.addHeader("Content-Type", "application/json");

  // Construir JSON: {"temperatura": 25.3, "humedad": 60.1}
  char body[128];
  snprintf(body, sizeof(body), "{\"temperatura\":%.2f,\"humedad\":%.2f}", temperatura, humedad);

  int httpCode = http.POST((uint8_t*)body, strlen(body));
  bool ok = (httpCode > 0 && httpCode < 400);

  // Opcional: leer respuesta
  String payload = http.getString();

  http.end();
  return ok;
}

void setup() {
  lcd.init();
  lcd.backlight();
  dht.begin();

  connectWiFi();
}

void loop() {
  float temperatura = dht.readTemperature(); // lee en °C
  float humedad = dht.readHumidity();

  lcd.clear();
  lcd.setCursor(0, 0);
  lcd.print("Temp: ");
  if (isnan(temperatura)) {
    lcd.print("Error");
  } else {
    lcd.print(temperatura);
    lcd.print((char)223); // símbolo de grado
    lcd.print("C");
  }

  lcd.setCursor(0, 1);
  lcd.print("Hum: ");
  if (isnan(humedad)) {
    lcd.print("Error");
  } else {
    lcd.print(humedad);
    lcd.print("%");
  }

  // Enviar a la API cada postIntervalMs
  unsigned long now = millis();
  if (!isnan(temperatura) && !isnan(humedad) && (now - lastPostMs >= postIntervalMs)) {
    bool enviado = postMedicion(temperatura, humedad);

    // Mostrar estado de envío brevemente
    lcd.setCursor(12, 1);
    lcd.print(enviado ? "OK " : "ERR");
    lastPostMs = now;
  }

  delay(2000);
}
