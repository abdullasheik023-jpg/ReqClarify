import type { DomainDefinition, DomainFeature, FeatureContext } from "./types";
import { splitList } from "./types";

const APPLIANCES: { label: string; pattern: RegExp }[] = [
  { label: "lights", pattern: /\blights?\b|\blighting\b/i },
  { label: "fans", pattern: /\bfans?\b/i },
  { label: "water motors", pattern: /\bwater motors?\b|\bwater pumps?\b|\bmotor pumps?\b/i },
  { label: "air conditioners", pattern: /\bair conditioners?\b|\bair conditioning\b|\bac units?\b/i },
  { label: "geysers", pattern: /\bgeysers?\b|\bwater heaters?\b/i },
  { label: "door locks", pattern: /\bdoor locks?\b|\bsmart locks?\b|\block doors?\b/i },
  { label: "smart plugs", pattern: /\bsmart plugs?\b|\bsmart sockets?\b/i },
];

function extractAppliances(input: string): string[] {
  return APPLIANCES.filter((item) => item.pattern.test(input)).map((item) => item.label);
}

function applianceList(ctx: FeatureContext): string {
  const list = ctx.entities.appliances ?? [];
  return list.length > 0 ? splitList(list) : "connected appliances";
}

const applianceControlDetail = (ctx: FeatureContext) =>
  `The system switches ${applianceList(ctx)} on and off (with speed or level adjustment where the device supports it) from one place, and shows the last confirmed state of each device.`;

const mobileDetail = (ctx: FeatureContext) =>
  `Homeowners and family members can control ${applianceList(ctx)}, check the water tank level, and review alerts from an Android and iOS mobile app, including when they are away from home.`;

const tankDetail = () =>
  "The water level in the tank is measured continuously and shown in the app with the time of the last reading, so the household knows when to run the motor.";

const features: DomainFeature[] = [
  {
    id: "appliance-control",
    name: "Appliance control",
    patterns: [
      /\b(control|controls|controlling|operate|operates|switch(?:es|ing)?|turn(?:s|ing)? (?:on|off))\b[^.]{0,90}\b(lights?|fans?|motors?|appliances?|pumps?|devices?|geysers?|sockets?)\b/i,
      /\b(lights?|fans?|motors?|appliances?|pumps?|devices?)\b[^.]{0,70}\b(control|controls|controlled|on\/off|switch(?:es|ing)?)\b/i,
      /\b(appliance|device) control\b/i,
    ],
    detail: applianceControlDetail,
    need: "Control lights, fans and water motors without walking to each switch",
    metric: {
      metric: "Reliable appliance control",
      detail:
        "Share of control commands that take effect on the first attempt, and the time it takes to switch a device from the app.",
    },
  },
  {
    id: "mobile-control",
    name: "Mobile app control",
    patterns: [
      /\b(mobile (app|application)|smartphone app|phone app|android app|ios app|from (?:their |my |a )?mobile phone|on (?:their |my )?phones?)\b/i,
    ],
    detail: mobileDetail,
    need: "Control and check the home from a phone, anywhere",
    metric: {
      metric: "Active household users in the app",
      detail: "Household members who open the app and control a device or check the tank during a week.",
    },
  },
  {
    id: "water-tank",
    name: "Water tank monitoring",
    patterns: [
      /\b(water tank|overhead tank|water level|tank level|sump|water storage|tank monitoring)\b/i,
    ],
    detail: tankDetail,
    need: "Know how much water is in the tank without climbing up to check",
    metric: {
      metric: "Accurate water-level monitoring",
      detail:
        "Difference between the level shown in the app and a manual check, plus how often the reading is refreshed.",
    },
  },
  {
    id: "alerts",
    name: "Alerts & notifications",
    patterns: [
      /\b(alerts?|alarms?|notif(?:y|ies|ication|ications)|warn(?:ing|ings)?|send (?:a )?message)\b/i,
    ],
    detail:
      "The system sends an alert when the water level is low or the tank is full, when the water motor runs longer than expected, and when a device stops responding; critical alerts repeat until acknowledged.",
    need: "Be told straight away when the water level or a device needs attention",
    metric: {
      metric: "Timely notifications",
      detail:
        "Time between a trigger event (low level, full tank, or device fault) and the alert reaching the household.",
    },
  },
  {
    id: "automation-rules",
    name: "Automation rules",
    patterns: [
      /\b(automat(?:e|ed|ically)|automation rules?|schedul(?:e|ed|ing)|timers?|triggers?|if\/then|when\b[^.]{0,40}\bthen)\b/i,
    ],
    detail:
      "Routine actions run without manual input — for example a schedule for the water motor, switching devices when the tank reaches a set level, and an all-off scene when everyone leaves.",
    need: "Have routine switching happen automatically",
  },
  {
    id: "energy-monitoring",
    name: "Energy usage monitoring",
    patterns: [
      /\b(energy (?:usage|consumption|monitoring)|power (?:usage|consumption)|electricity (?:bill|usage)|kilowatt|kwh)\b/i,
    ],
    detail:
      "Energy use per appliance is recorded and summarised so the household can see which devices cost the most to run.",
    need: "Understand which appliances use the most energy",
    metric: {
      metric: "Measured energy use per appliance",
      detail: "Energy consumed by monitored appliances, compared with the previous billing period.",
    },
  },
  {
    id: "security-access",
    name: "Security & access devices",
    patterns: [
      /\b(security (?:system|devices?|cameras?)|cctv|cameras?|smart locks?|door locks?|motion sensors?|intruder|burglar)\b/i,
    ],
    detail:
      "Connected locks, cameras, or motion sensors report their status in the app and raise an alert when an unexpected event occurs.",
    need: "Keep an eye on the home and be alerted to unexpected activity",
  },
  {
    id: "climate-control",
    name: "Temperature & climate control",
    patterns: [
      /\b(thermostat|air conditioner|air conditioning|heating|temperature (?:control|monitoring)|geyser|water heater)\b/i,
    ],
    detail:
      "Temperature and climate devices can be switched or set to a target level from the app, with the current reading shown alongside.",
    need: "Keep the home comfortable without leaving devices running unnecessarily",
  },
  {
    id: "roles-permissions",
    name: "Household roles & permissions",
    patterns: [
      /\b(roles?|permissions?|access levels?|family members?|guests?|separate accounts?)\b/i,
    ],
    detail:
      "Each household member signs in with their own account and can only control the devices allowed for their role; guests can be given temporary, limited access.",
    need: "Give each person the right level of control",
  },
  {
    id: "activity-history",
    name: "Device activity history",
    patterns: [/\b(activity log|device history|usage history|event log|device logs?)\b/i],
    detail:
      "Device changes, tank levels, and alerts are recorded with a timestamp so the household can look back at what happened.",
    need: "See what happened and when",
  },
  {
    id: "voice-control",
    name: "Voice control",
    patterns: [/\b(voice (?:control|commands?)|alexa|google home|google assistant|siri)\b/i],
    detail:
      "Supported appliances can also be controlled with voice commands through a compatible smart speaker or assistant.",
    need: "Control devices hands-free",
  },
];

export const homeAutomationDomain: DomainDefinition = {
  id: "home-automation",
  label: "Home automation",
  summary:
    "A connected home system that monitors and controls devices such as lights, fans, pumps, and sensors.",
  signals: [
    { pattern: /\bhome automation\b/i, weight: 6, label: "home automation" },
    { pattern: /\bsmart home\b/i, weight: 6, label: "smart home" },
    { pattern: /\b(water tank|overhead tank|sump|tank level|water level)\b/i, weight: 4, label: "water tank" },
    { pattern: /\bwater motors?\b|\bwater pumps?\b/i, weight: 4, label: "water motor" },
    {
      pattern:
        /\b(control|controls|controlling|switch(?:es|ing)?|turn(?:s|ing)? (?:on|off))\b[^.]{0,80}\b(lights?|fans?|appliances?|motors?|pumps?|devices?)\b/i,
      weight: 5,
      label: "appliance control",
    },
    {
      pattern:
        /\b(lights?|fans?|appliances?|motors?)\b[^.]{0,60}\b(control|controls|controlled|on\/off|switch(?:es|ing)?)\b/i,
      weight: 4,
      label: "appliance control",
    },
    { pattern: /\b(iot|smart devices?|smart plugs?|smart locks?|thermostat|sensors?|relay|relays)\b/i, weight: 2.5, label: "smart devices" },
    { pattern: /\b(home devices?|home appliances?|household devices?|connected home)\b/i, weight: 2.5, label: "home devices" },
    { pattern: /\b(energy (?:usage|monitoring)|electricity bill|solar)\b/i, weight: 1.5, label: "home energy" },
  ],
  features,
  nfrs: [
    {
      id: "reliable-control",
      title: "Reliable device control",
      detail:
        "Commands are acknowledged and retried, and the app shows the last confirmed state of each device instead of an assumed state.",
    },
    {
      id: "alert-delivery",
      title: "Alert delivery & latency",
      detail:
        "Water-level and device-fault alerts reach the household within seconds, are retried when delivery fails, and critical alerts stay visible until acknowledged.",
    },
    {
      id: "connectivity-resilience",
      title: "Connectivity resilience",
      detail:
        "When the internet link drops, the local controller keeps device control working on the home network and syncs state when the connection returns.",
    },
    {
      id: "electrical-safety",
      title: "Electrical safety",
      detail:
        "Installation follows local electrical safety rules, and pumps and motors are protected against dry running and overload.",
    },
    {
      id: "security-privacy",
      title: "Security & privacy",
      detail:
        "Device commands and accounts are protected in transit, and only authorised household members can control or view the home.",
    },
  ],
  metrics: [
    {
      id: "reliable-control",
      metric: "Reliable appliance control",
      detail:
        "Share of control commands that take effect on the first attempt, and the time it takes to switch a device from the app.",
    },
    {
      id: "tank-accuracy",
      metric: "Accurate water-level monitoring",
      detail:
        "Difference between the level shown in the app and a manual check, plus how often the reading is refreshed.",
    },
    {
      id: "timely-notifications",
      metric: "Timely notifications",
      detail:
        "Time between a low-level, full-tank, or fault event and the alert reaching the household.",
    },
    {
      id: "resource-waste",
      metric: "Reduced water and energy waste",
      detail:
        "Overflow incidents, dry-run events, and motor run time compared with the period before installation.",
    },
  ],
  constraints: [
    {
      label: "Hardware",
      kind: "hardware",
      missing:
        "Not specified — confirm the controller or hub, relays, and sensors (for example ESP32, Arduino, or Wi-Fi smart switches).",
    },
    {
      label: "Connectivity",
      kind: "connectivity",
      missing:
        "Not specified — confirm how devices connect (Wi-Fi, Zigbee, or MQTT) and what should happen when the connection drops.",
    },
    {
      label: "Safety",
      kind: "safety",
      missing:
        "Not specified — confirm fail-safe behaviour, manual override, and electrical safety requirements.",
    },
    {
      label: "Budget",
      kind: "budget",
      missing: "Not specified — confirm the budget for hardware, installation, and development.",
    },
    {
      label: "Timeline",
      kind: "timeline",
      missing: "Not specified — confirm the target installation date.",
    },
  ],
  defaultAudience: {
    name: "Homeowners and family members",
    description:
      "The people living in the home who control appliances, monitor the water tank, and receive alerts.",
    needs: [
      "Control lights, fans and water motors from a phone",
      "See the water tank level without checking manually",
      "Get an alert before the tank runs empty or overflows",
    ],
  },
  audienceOptions: [
    { value: "homeowners", label: "Homeowners", hint: "The person who owns and administers the home" },
    { value: "family", label: "Family members", hint: "Everyone living in the home" },
    { value: "homeowners-family", label: "Homeowners and family members", hint: "The whole household, with the owner in charge" },
    { value: "landlord", label: "Landlords or property managers", hint: "Managing one or more rental properties" },
    { value: "technician", label: "Installers or technicians", hint: "People who set up and maintain the system" },
  ],
  audienceProfiles: {
    homeowners: {
      name: "Homeowners",
      description: "The person who owns and administers the home, with full control of all devices and settings.",
    },
    family: {
      name: "Family members",
      description: "People living in the home who control devices, check the tank level, and receive alerts.",
    },
    "homeowners-family": {
      name: "Homeowners and family members",
      description:
        "The people living in the home who control appliances, monitor the water tank, and receive alerts.",
    },
    landlord: {
      name: "Landlords or property managers",
      description: "People managing one or more properties who need remote oversight of devices and alerts.",
    },
    technician: {
      name: "Installers or technicians",
      description: "People who install, configure, and maintain the controllers and sensors.",
    },
  },
  answers: {
    features: {
      appliances: {
        lights: {
          title: "Lighting control",
          detail: "Lights can be switched on and off, and dimmed where the fitting supports it, individually or as a group.",
          need: "Switch lights individually or together",
          metric: { metric: "Reliable lighting control", detail: "Successful light commands and time to switch a light from the app." },
        },
        fans: {
          title: "Fan control",
          detail: "Fans can be switched on and off, with speed control where the fan supports it.",
          need: "Adjust fans without reaching for a regulator",
        },
        "water-motors": {
          title: "Water motor control",
          detail: "The water motor can be started and stopped from the app, with its running state visible.",
          need: "Start and stop the water motor remotely",
        },
        "air-conditioners": {
          title: "Air conditioner control",
          detail: "Air conditioners can be switched on and off and set to a target temperature from the app.",
          need: "Set the air conditioner without hunting for the remote",
        },
        geysers: {
          title: "Geyser control",
          detail: "Geysers can be switched on and off on demand or on a schedule so they are not left running.",
          need: "Heat water only when it is needed",
        },
        "door-locks": {
          title: "Door lock control",
          detail: "Connected door locks can be locked or unlocked from the app with a record of who unlocked them.",
          need: "Check and control door locks remotely",
        },
      },
      "tank-sensing": {
        ultrasonic: {
          title: "Ultrasonic tank level sensing",
          detail: "A non-contact ultrasonic sensor measures the water level from the top of the tank and reports it to the controller.",
          need: "Know the water level without a float inside the tank",
        },
        "float-switch": {
          title: "Float switch level detection",
          detail: "Full and empty float switches report tank state and trigger the motor cut-off at fixed heights.",
          need: "Simple, reliable full and empty detection",
        },
        "tank-full-alert": {
          title: "Tank-full alert",
          detail: "The household is alerted when the tank reaches full so the motor can be stopped before it overflows.",
          need: "Avoid an overflow",
        },
        "low-water-alert": {
          title: "Low-water alert",
          detail: "The household is alerted when the tank falls below a safe level so the motor is never run dry.",
          need: "Know before the tank runs empty",
        },
        "auto-motor-control": {
          title: "Automatic motor control from tank level",
          detail: "The motor starts when the tank is low and stops when it is full, with a maximum run time and manual override.",
          need: "Fill the tank without watching the motor",
        },
      },
      "automation-rules": {
        scheduled: {
          title: "Scheduled device control",
          detail: "Devices and the water motor can follow a daily or weekly schedule, with exceptions for holidays or special days.",
          need: "Have routine switching happen on a schedule",
        },
        "tank-automation": {
          title: "Tank-level automation",
          detail: "The water motor starts or stops automatically at configurable tank levels so the tank does not overflow or run dry.",
          need: "Keep the tank between safe levels automatically",
          metric: { metric: "Automatic tank-level actions", detail: "Motor start and stop events triggered at the configured levels without manual input." },
        },
        "all-off": {
          title: "All-off scene",
          detail: "A single action switches the selected lights, fans, and motors off when the home is empty or at night.",
          need: "Turn everything off with one action",
        },
        scene: {
          title: "Custom scenes",
          detail: "Named scenes group several devices and settings into one action, such as a night mode or a morning routine.",
          need: "Apply a group of device settings in one tap",
        },
      },
      alerts: {
        "low-level": {
          title: "Low water-level alert",
          detail: "An alert is sent when the tank falls below a configurable low level, before the supply runs out.",
          need: "Know early when the tank is running low",
          metric: { metric: "Timely low-level alerts", detail: "Time between the tank crossing the low-level threshold and the alert reaching the household." },
        },
        "tank-full": {
          title: "Tank-full alert",
          detail: "An alert is sent when the tank reaches full so the motor can be stopped and overflow avoided.",
          need: "Know when the tank is full",
        },
        "motor-runtime": {
          title: "Water motor runtime alert",
          detail: "An alert is sent when the motor has been running longer than the configured maximum, which can indicate a dry run or leak.",
          need: "Catch a motor left running too long",
        },
        "device-offline": {
          title: "Device-offline alert",
          detail: "An alert is sent when a controller or device stops responding for longer than a configurable period.",
          need: "Know when a device has stopped responding",
        },
        "high-energy": {
          title: "High energy-use alert",
          detail: "An alert is sent when an appliance's energy use goes above its expected level.",
          need: "Spot an appliance using unusual amounts of power",
        },
      },
      "tank-monitoring": {
        "live-level": {
          title: "Live water-level display",
          detail: "The current tank level is shown as a percentage in the app and refreshes as the level changes.",
          need: "See the current tank level at a glance",
          metric: { metric: "Tank-level reading freshness", detail: "Time between a level change and the updated reading appearing in the app." },
        },
        "auto-cutoff": {
          title: "Automatic motor cutoff",
          detail: "The water motor stops automatically when the tank is full or when the level falls below the safe minimum.",
          need: "Prevent overflow and dry running automatically",
        },
        "usage-history": {
          title: "Water usage history",
          detail: "Tank level and motor run time are recorded so daily and weekly water use can be reviewed.",
          need: "Understand how much water the home uses",
        },
        "manual-fallback": {
          title: "Manual reading fallback",
          detail: "When the sensor is unavailable, a manually entered reading keeps the level display and alerts sensible until the sensor returns.",
          need: "Keep using the system when the sensor fails",
        },
      },
      "alert-channels": {
        push: {
          title: "In-app push notifications",
          detail: "Alerts are delivered as push notifications to the mobile app and kept in an alert history.",
          need: "Get alerts on the phone without checking the app",
        },
        sms: {
          title: "SMS alerts",
          detail: "Critical alerts are also sent by SMS to configured phone numbers so they arrive when the app is closed or data is unavailable.",
          need: "Get critical alerts even without internet",
        },
        email: {
          title: "Email alerts",
          detail: "Alerts and a periodic summary of device and tank activity are sent by email.",
          need: "Receive alerts in email",
        },
        siren: {
          title: "Audible alarm",
          detail: "A local audible alarm sounds for critical events such as a full tank or an offline controller.",
          need: "Hear an alarm inside the home",
        },
        banner: {
          title: "In-app alert banner",
          detail: "Unacknowledged alerts stay visible as a banner in the app until someone dismisses them.",
          need: "See an alert that has not been dealt with yet",
        },
      },
    },
    nfrs: {
      safety: {
        "manual-override": {
          title: "Manual override",
          detail: "Every automated action can be overridden manually at the switch or in the app, and the override is shown clearly in the device status.",
        },
        "fail-safe": {
          title: "Fail-safe on connection loss",
          detail: "If the controller loses its network connection, motors and relays return to a safe state and the app shows the device as unreachable rather than off.",
        },
        overflow: {
          title: "Overflow and dry-run protection",
          detail: "The motor is cut off when the tank reaches full or when there is no water to pump, even if the app is offline.",
          replaces: ["electrical-safety"],
        },
        "power-backup": {
          title: "Power backup",
          detail: "After a power cut, the controller restarts on its own and restores the last known safe device state without manual intervention.",
        },
        "offline-alert": {
          title: "Offline device alert",
          detail: "If a device or the controller stops responding, the household is alerted within the configured window.",
        },
      },
    },
    users: {
      access: {
        owner: {
          name: "Homeowners",
          description: "The person who owns and administers the home, with full control of all devices, users, and settings.",
          needs: ["Manage household access and device settings", "Control every appliance and motor"],
        },
        family: {
          name: "Family members",
          description: "People living in the home who control devices, check the tank level, and receive alerts.",
          needs: ["Control lights, fans and water motors from a phone", "See the water tank level"],
        },
        guests: {
          name: "Guests",
          description: "Temporary visitors given limited, time-bound access to selected devices.",
          needs: ["Control only the devices shared with them", "Lose access automatically when the visit ends"],
        },
        technician: {
          name: "Service technicians",
          description: "Installers or maintenance staff with access limited to diagnostics and device setup.",
          needs: ["Inspect device health and diagnostics", "Set up and test controllers without full household access"],
        },
        shared: {
          name: "Household users (shared login)",
          description: "Everyone in the home uses a single shared login rather than separate accounts.",
          needs: ["Control devices without creating accounts"],
        },
      },
    },
    technology: {
      hardware: {
        "wifi-relays": {
          label: "Switching hardware",
          value: "Wi-Fi smart switches or relays wired to lights, fans, and water motors.",
        },
        microcontroller: {
          label: "Controller",
          value: "ESP32 or Arduino controller board with relays and connected sensors.",
        },
        "water-sensor": {
          label: "Tank sensor",
          value: "Water-level sensor in the tank (for example an ultrasonic or float sensor).",
        },
        "smart-devices": {
          label: "Existing devices",
          value: "Existing smart plugs, bulbs, or hubs, integrated where the platform allows.",
        },
      },
    },
    integrations: {
      hardware: {
        "wifi-relays": {
          name: "Home Wi-Fi network",
          detail: "Wi-Fi coverage reaches each smart switch or relay, with a stable router channel for device commands.",
        },
        microcontroller: {
          name: "Controller board & relays",
          detail: "ESP32 or Arduino board wired to relays and powered independently, with a reliable local network connection.",
        },
        "water-sensor": {
          name: "Water-level sensor",
          detail: "A sensor mounted in the tank that reports the level to the controller and needs periodic cleaning or calibration.",
        },
        "smart-devices": {
          name: "Existing smart devices",
          detail: "Existing smart plugs, bulbs, or hubs that must be supported by the platform or replaced.",
        },
      },
      "alert-channels": {
        push: {
          name: "Push notification service",
          detail: "A push notification provider for Android and iOS devices, with per-user device tokens.",
        },
        sms: {
          name: "SMS gateway",
          detail: "An SMS delivery service for critical alerts sent to configured phone numbers.",
        },
        email: {
          name: "Email delivery service",
          detail: "An email service for alerts and periodic activity summaries.",
        },
        siren: {
          name: "Local alarm",
          detail: "A siren or buzzer connected to the controller for audible alerts inside the home.",
        },
      },
    },
    ignored: {
      hardware: ["not-decided"],
      "automation-rules": ["manual-only"],
      "tank-monitoring": ["not-sure"],
      safety: ["not-sure"],
    },
  },
  problem: () =>
    "Light switches for lights, fans, and water motors are spread around the home, the water tank level is only known by checking it manually, and problems such as an empty tank, an overflow, or a motor left running are noticed late.",
  outcome: () =>
    "A connected home where lights, fans, and water motors can be controlled from a phone, the water tank level is visible at any time, and the household is alerted early enough to act before the tank runs empty or overflows.",
  title: ({ aiPowered }) =>
    aiPowered ? "Smart AI Home Automation System" : "Smart Home Automation System",
  technology: (ctx) => [
    {
      label: "Platform",
      value:
        ctx.platform.id !== "unknown"
          ? `${ctx.platform.label} connected to an on-site home controller.`
          : "A mobile app connected to an on-site home controller is proposed.",
      source: ctx.platform.id !== "unknown" ? "input" : "assumed",
    },
    {
      label: "Mobile application",
      value: "A cross-platform mobile framework such as React Native or Flutter is suggested for Android and iOS.",
      source: "assumed",
    },
    {
      label: "Controller or hub",
      value: "ESP32 or Arduino controller with relays, or Wi-Fi smart switches (to be confirmed).",
      source: "assumed",
    },
    {
      label: "Tank sensing",
      value: "Ultrasonic or float water-level sensor connected to the controller (to be confirmed).",
      source: "assumed",
    },
    {
      label: "Connectivity",
      value: "Wi-Fi with MQTT to a local hub is suggested; confirm router coverage and fallback behaviour.",
      source: "assumed",
    },
    {
      label: "Data & accounts",
      value: "A lightweight cloud database for household accounts, device state, and alert history (to be confirmed).",
      source: "assumed",
    },
  ],
  openQuestions: {
    platform: [
      "What controller, relays, and sensors will be used, and how will devices connect (Wi-Fi, Zigbee, or MQTT)?",
    ],
    nonFunctional: [
      "What should happen when the internet connection or power drops, and how should the water motor fail safe?",
    ],
    constraints: [
      "What is the budget for hardware, installation, and development, and what is the target installation date?",
    ],
    integrations: [
      "Which notification channels (push, SMS, email, or siren) are needed, and are any existing smart devices already installed?",
    ],
    metrics: [
      "What water-level thresholds should trigger alerts, and what counts as a timely notification for the household?",
    ],
    problem: [
      "Does the inferred problem statement match what you want the smart home system to fix?",
    ],
    users: [
      "Who should have access to the app — only the homeowner, all family members, or guests and technicians too?",
    ],
  },
  questions: [
    {
      id: "q-ha-access",
      field: "access",
      dimension: "users",
      order: 20,
      priority: 88,
      kind: "multi",
      prompt: "Who should be able to control the system?",
      help: "Choose everyone who needs access. Permissions and sign-in follow from this answer.",
      options: [
        { value: "owner", label: "Homeowner with full control", hint: "Manage devices, users, and settings" },
        { value: "family", label: "Family members", hint: "Shared control of appliances and alerts" },
        { value: "guests", label: "Guests with limited access", hint: "Temporary access to selected devices" },
        { value: "technician", label: "Service technician", hint: "Diagnostics and setup only" },
        { value: "shared", label: "Single shared login", hint: "One login for the whole household" },
      ],
      allowOther: true,
      otherLabel: "Someone else — describe",
    },
    {
      id: "q-ha-appliances",
      field: "appliances",
      dimension: "functional",
      order: 30,
      priority: 86,
      kind: "multi",
      prompt: "Which appliances should the system control?",
      help: "Select all that apply, or describe the appliances in your own words.",
      options: [
        { value: "lights", label: "Lights" },
        { value: "fans", label: "Fans" },
        { value: "water-motors", label: "Water motors or pumps" },
        { value: "air-conditioners", label: "Air conditioners" },
        { value: "geysers", label: "Geysers or water heaters" },
        { value: "door-locks", label: "Door locks" },
      ],
      allowOther: true,
      otherLabel: "Another appliance",
      when: (ctx) => !ctx.featureIds.has("appliance-control"),
    },
    {
      id: "q-ha-rules",
      field: "automation-rules",
      dimension: "functional",
      order: 31,
      priority: 92,
      kind: "multi",
      prompt: "Which automation rules should the first release include?",
      help: "Select all that apply. Manual control always stays available even when rules are added.",
      options: [
        { value: "scheduled", label: "Scheduled on/off", hint: "Daily or weekly schedules for devices and the motor" },
        { value: "tank-automation", label: "Tank-level automation", hint: "Start or stop the motor at set water levels" },
        { value: "all-off", label: "All-off when away", hint: "One action turns every selected device off" },
        { value: "scene", label: "Custom scenes", hint: "Group several device settings into one tap" },
        { value: "manual-only", label: "Manual control only", hint: "No automation rules in the first release" },
      ],
      allowOther: true,
      otherLabel: "Another rule",
      when: (ctx) => !ctx.featureIds.has("automation-rules"),
    },
    {
      id: "q-ha-tank",
      field: "tank-monitoring",
      dimension: "functional",
      order: 32,
      priority: 81,
      kind: "multi",
      prompt: "What should the water tank monitoring do?",
      help: "Select each behaviour the first release needs, or add your own.",
      options: [
        { value: "live-level", label: "Show the live level", hint: "Current level as a percentage in the app" },
        { value: "auto-cutoff", label: "Stop the motor automatically", hint: "Cut off at full or empty to prevent overflow and dry runs" },
        { value: "usage-history", label: "Keep water usage history", hint: "Review daily and weekly consumption" },
        { value: "manual-fallback", label: "Manual reading fallback", hint: "Keep working when the sensor is unavailable" },
        { value: "not-sure", label: "Not sure yet", hint: "Keep level display and alerts as the baseline" },
      ],
      allowOther: true,
      otherLabel: "Another behaviour",
      when: (ctx) => ctx.featureIds.has("water-tank"),
    },
    {
      id: "q-ha-tank-sensing",
      field: "tank-sensing",
      dimension: "functional",
      order: 75,
      priority: 99,
      kind: "multi",
      prompt: "How should the tank level be sensed and acted on?",
      help: "This follow-up appears because tank monitoring or tank-level automation was selected.",
      options: [
        { value: "ultrasonic", label: "Ultrasonic level sensor", hint: "Non-contact reading from the top of the tank" },
        { value: "float-switch", label: "Float switch", hint: "Full and empty switches at fixed heights" },
        { value: "tank-full-alert", label: "Tank-full alert", hint: "Notify when the tank is full" },
        { value: "low-water-alert", label: "Low-water alert", hint: "Notify when the tank is empty or low" },
        { value: "auto-motor-control", label: "Automatic motor control", hint: "Start and stop the motor from the level" },
      ],
      allowOther: true,
      otherLabel: "Another method",
      followUp: true,
      when: (ctx) =>
        ctx.picked("tank-monitoring", "auto-cutoff", "live-level") || ctx.picked("automation-rules", "tank-automation"),
    },
    {
      id: "q-ha-alerts",
      field: "alerts",
      dimension: "functional",
      order: 33,
      priority: 84,
      kind: "multi",
      prompt: "Which alerts should the system send?",
      help: "Select all that apply. Alerts are only useful if they lead to an action.",
      options: [
        { value: "low-level", label: "Low water level", hint: "Before the tank runs empty" },
        { value: "tank-full", label: "Tank full", hint: "Stop the motor and avoid overflow" },
        { value: "motor-runtime", label: "Motor running too long", hint: "Possible dry run or leak" },
        { value: "device-offline", label: "Device or controller offline", hint: "A device stopped responding" },
        { value: "high-energy", label: "High energy use", hint: "An appliance is using more power than usual" },
      ],
      allowOther: true,
      otherLabel: "Another alert",
      when: (ctx) => !ctx.featureIds.has("alerts"),
    },
    {
      id: "q-ha-alert-channel",
      field: "alert-channels",
      dimension: "functional",
      order: 34,
      priority: 83,
      kind: "multi",
      prompt: "How should alerts reach you?",
      help: "Select every channel the household needs. Push is the baseline in the mobile app.",
      options: [
        { value: "push", label: "Push notification in the app", hint: "Immediate alert on the phone" },
        { value: "sms", label: "SMS", hint: "For critical alerts when data is unavailable" },
        { value: "email", label: "Email", hint: "Alerts and periodic summaries" },
        { value: "siren", label: "Audible alarm or siren", hint: "Local alarm inside the home" },
        { value: "banner", label: "In-app alert banner", hint: "Stays visible until dismissed" },
      ],
      allowOther: true,
      otherLabel: "Another channel",
      when: (ctx) => ctx.featureIds.has("alerts"),
    },
    {
      id: "q-ha-hardware",
      field: "hardware",
      dimension: "platform",
      order: 40,
      priority: 95,
      kind: "multi",
      prompt: "What hardware and connectivity should the system use?",
      help: "This decides the technical architecture and installation work. Choose 'Not decided yet' if you want it left open.",
      options: [
        { value: "wifi-relays", label: "Wi-Fi smart switches or relays", hint: "Wired to lights, fans, and motors" },
        { value: "microcontroller", label: "ESP32 or Arduino controller", hint: "Controller board with relays and sensors" },
        { value: "water-sensor", label: "Water-level sensor", hint: "Ultrasonic or float sensor in the tank" },
        { value: "smart-devices", label: "Existing smart devices", hint: "Smart plugs, bulbs, or hubs already installed" },
        { value: "not-decided", label: "Not decided yet", hint: "Keep hardware open and list it as a decision" },
      ],
      allowOther: true,
      otherLabel: "Other hardware",
    },
    {
      id: "q-ha-safety",
      field: "safety",
      dimension: "nonFunctional",
      order: 50,
      priority: 79,
      kind: "multi",
      prompt: "Which safety and reliability needs matter most?",
      help: "These become non-functional requirements. Choose any that apply.",
      options: [
        { value: "manual-override", label: "Manual override", hint: "Every automated action can be overridden" },
        { value: "fail-safe", label: "Fail-safe on connection loss", hint: "Devices return to a safe state" },
        { value: "overflow", label: "Overflow and dry-run protection", hint: "Cut off the motor at full or empty" },
        { value: "power-backup", label: "Power backup and auto-recovery", hint: "Restart cleanly after a power cut" },
        { value: "offline-alert", label: "Offline device alerts", hint: "Tell the household when a device stops responding" },
        { value: "not-sure", label: "Not sure — use sensible defaults", hint: "Apply the standard safety baseline" },
      ],
      allowOther: true,
      otherLabel: "Another safety need",
    },
    {
      id: "q-ha-constraints",
      field: "constraints",
      dimension: "constraints",
      order: 80,
      priority: 77,
      kind: "text",
      prompt: "What constraints should the brief respect?",
      help: "Budget, timeline, installation limits, electrical rules, or existing hardware. One line is enough.",
      placeholder:
        "e.g. Budget around $400, install within 2 months, must work with the existing Wi-Fi router and wiring",
      maxLength: 600,
    },
    {
      id: "q-ha-problem",
      field: "problem",
      dimension: "problem",
      order: 10,
      priority: 70,
      kind: "text",
      prompt: "What problem should the smart home system solve?",
      help: "One or two sentences about how the home is managed now and where it breaks down.",
      placeholder:
        "e.g. We keep forgetting to switch off the water motor and only notice an overflow when the tank spills.",
      maxLength: 600,
      when: (ctx) => ctx.finding("problem").status !== "found",
    },
  ],
  extractEntities: (input) => ({ appliances: extractAppliances(input) }),
};
