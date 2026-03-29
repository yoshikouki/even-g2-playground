import {
  DeviceConnectType,
  OsEventTypeList,
  StartUpPageCreateResult,
  type CreateStartUpPageContainer,
  type EvenHubEvent,
  type TextContainerUpgrade,
  waitForEvenAppBridge
} from "@evenrealities/even_hub_sdk";

const app = document.createElement("main");
app.style.fontFamily = "ui-sans-serif, system-ui, sans-serif";
app.style.maxWidth = "720px";
app.style.margin = "0 auto";
app.style.padding = "24px";
app.style.lineHeight = "1.6";

const title = document.createElement("h1");
title.textContent = "Even G2 Playground";

const summary = document.createElement("p");
summary.textContent =
  "This page initializes the Even Hub SDK bridge, renders device information, and registers a basic text container for the glasses.";

const statusHeading = document.createElement("h2");
statusHeading.textContent = "Bridge Status";

const statusBlock = document.createElement("pre");
statusBlock.textContent = "Waiting for Even App bridge...";
statusBlock.style.padding = "16px";
statusBlock.style.background = "#f5f5f5";
statusBlock.style.borderRadius = "12px";
statusBlock.style.whiteSpace = "pre-wrap";

const eventHeading = document.createElement("h2");
eventHeading.textContent = "Recent Events";

const eventList = document.createElement("ul");
eventList.style.paddingLeft = "20px";

app.append(title, summary, statusHeading, statusBlock, eventHeading, eventList);
document.body.style.margin = "0";
document.body.append(app);

const pushEvent = (message: string) => {
  const item = document.createElement("li");
  item.textContent = `${new Date().toLocaleTimeString()}: ${message}`;
  eventList.prepend(item);

  while (eventList.childElementCount > 8) {
    eventList.removeChild(eventList.lastElementChild as Node);
  }
};

const describeEvent = (event: EvenHubEvent): string => {
  if (event.textEvent) {
    return `Text event on ${event.textEvent.containerName ?? "unknown"} (${event.textEvent.eventType ?? "unknown"})`;
  }

  if (event.listEvent) {
    return `List event on ${event.listEvent.containerName ?? "unknown"} (${event.listEvent.eventType ?? "unknown"})`;
  }

  if (event.sysEvent) {
    return `System event (${event.sysEvent.eventType ?? "unknown"})`;
  }

  if (event.audioEvent) {
    return `Audio event (${event.audioEvent.audioPcm.length} bytes)`;
  }

  return "Unknown Even Hub event";
};

const formatConnectType = (connectType: DeviceConnectType | undefined): string =>
  connectType ?? DeviceConnectType.None;

const bootstrap = async () => {
  try {
    const bridge = await waitForEvenAppBridge();
    const device = await bridge.getDeviceInfo();

    statusBlock.textContent = JSON.stringify(
      {
        bridge: "ready",
        model: device?.model ?? "unknown",
        serialNumber: device?.sn ?? "unknown",
        connectType: formatConnectType(device?.status.connectType),
        batteryLevel: device?.status.batteryLevel ?? null,
        isWearing: device?.status.isWearing ?? null,
        isCharging: device?.status.isCharging ?? null
      },
      null,
      2
    );

    const createResult = await bridge.createStartUpPageContainer({
      containerTotalNum: 1,
      textObject: [
        {
          containerID: 1,
          containerName: "hello-text",
          xPosition: 40,
          yPosition: 40,
          width: 496,
          height: 80,
          content: "Hello from G2 Playground!",
          isEventCapture: 1
        }
      ]
    } as CreateStartUpPageContainer);

    pushEvent(
      createResult === StartUpPageCreateResult.success
        ? "Created startup text container"
        : `Container creation returned code ${createResult}`
    );

    bridge.onDeviceStatusChanged((status) => {
      if (device) {
        device.updateStatus(status);
      }

      statusBlock.textContent = JSON.stringify(
        {
          bridge: "ready",
          model: device?.model ?? "unknown",
          serialNumber: device?.sn ?? status.sn,
          connectType: formatConnectType(status.connectType),
          batteryLevel: status.batteryLevel ?? null,
          isWearing: status.isWearing ?? null,
          isCharging: status.isCharging ?? null
        },
        null,
        2
      );

      pushEvent(`Device status changed: ${formatConnectType(status.connectType)}`);
    });

    bridge.onEvenHubEvent((event) => {
      pushEvent(describeEvent(event));

      if (event.textEvent?.eventType === OsEventTypeList.CLICK_EVENT) {
        void bridge.textContainerUpgrade({
          containerID: 1,
          containerName: "hello-text",
          content: "Text container tapped on Even G2!"
        } as TextContainerUpgrade);
      }
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    statusBlock.textContent = `Failed to initialize Even App bridge.\n\n${message}`;
    pushEvent("Bridge initialization failed. Open this page from the Even App WebView.");
  }
};

void bootstrap();
