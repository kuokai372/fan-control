# F3 fan control with ESP32

This project keeps the fan's original control board. The ESP32 webpage sends short button-press commands through isolated PhotoMOS contacts connected in parallel with the original tactile buttons. It does not drive the fan motor or the 28BYJ-48 swing motor directly.

## Important hardware safety

- The pictured fan contains a rechargeable battery. Disconnect USB power and unplug the battery before soldering or measuring continuity.
- Do not connect ESP32 GPIO pins directly to the fan board, battery, motor, or the stepper-driver inputs.
- Use one suitably rated, 3.3 V-input PhotoMOS relay per button. Its isolated output contacts go across the two electrical sides of that button. Confirm the two sides with a meter; four tactile-switch legs usually form two internally connected pairs.
- The exact button pads and electrical ratings have not yet been verified from the photos. Do not enable firmware outputs until the pads and isolated wiring have been checked.
- `F3FanController.ino` assumes a classic ESP32-WROOM DevKit pinout. Check your exact ESP32 board before using these GPIO assignments. Never expose the controller with router port forwarding.

## Setup

1. Install the Espressif ESP32 Arduino board package and select a classic ESP32-WROOM development board.
2. Open `F3FanController/F3FanController.ino`. Replace `YOUR_WIFI_NAME` and `YOUR_WIFI_PASSWORD` with your local Wi-Fi credentials. Keep real credentials out of GitHub.
3. Confirm the GPIO pin map matches your board and the PhotoMOS input modules.
4. Upload the sketch, then upload the contents of `F3FanController/data/` to the ESP32 LittleFS filesystem using an ESP32 filesystem uploader.
5. Open the IP address printed in the Arduino serial monitor, or try `http://f3-fan.local`, from a phone/computer on the same Wi-Fi.
6. Leave `BUTTON_OUTPUTS_ENABLED` false until all six isolated button connections have been tested. Only then set it true and upload the sketch again.

The page offers power, speed up/down, swing, timer, and light button presses. The stock board does not provide state feedback to the ESP32, so use the fan's own display to confirm its state and speed.

GitHub Pages remains a demonstration page. Browsers block an HTTPS GitHub Pages site from directly calling the ESP32's local HTTP API, so the real control page is served by the ESP32 itself.
