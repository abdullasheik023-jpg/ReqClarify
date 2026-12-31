import type { DomainDefinition, DomainFeature } from "./types";

const features: DomainFeature[] = [
  {
    id: "soil-monitoring",
    name: "Soil & field monitoring",
    patterns: [/\b(soil moisture|soil (?:sensor|condition|health|ph)|moisture (?:levels?|sensors?)|field monitoring|crop monitoring|monitor (?:the )?(?:crops?|fields?|soil))\b/i],
    detail:
      "Soil moisture and related readings are collected from field sensors at a set interval and stored with the plot and timestamp.",
    need: "See field conditions without walking the land",
    metric: { metric: "Reading freshness", detail: "Share of plots whose latest reading is within the expected interval." },
  },
  {
    id: "irrigation-control",
    name: "Automated irrigation control",
    patterns: [/\b(irrigat\w*|water (?:pump|motor|valve)s?|pump control|automatic watering|drip)\b/i],
    detail:
      "Pumps or valves start and stop automatically when soil moisture crosses a threshold, with a manual override from the app.",
    need: "Water crops on time without being on site",
    metric: { metric: "Irrigation runs triggered automatically", detail: "Share of watering cycles started by thresholds rather than manually." },
  },
  {
    id: "alerts",
    name: "Threshold alerts & notifications",
    patterns: [/\b(alerts?|notif(?:y|ication|ications)|sms|warnings?|thresholds?|reminders?)\b/i],
    detail:
      "Farmers receive an SMS or push alert when readings cross a threshold, a device goes offline, or a pump fails.",
    need: "Be told about a problem before the crop is affected",
    metric: { metric: "Time to notify after a threshold breach", detail: "Average time between a breach and the alert reaching the farmer." },
  },
  {
    id: "weather",
    name: "Weather & climate data",
    patterns: [/\b(weather|rainfall|rain|temperature|humidity|climate|forecast)\b/i],
    detail: "Local temperature, humidity, and rainfall readings are shown alongside sensor data and used in thresholds.",
    need: "Factor weather into watering decisions",
  },
  {
    id: "crop-records",
    name: "Crop & plot records",
    patterns: [/\b(crops?|plots?|fields?|greenhouse|plantation|sowing|harvest|crop cycles?|farm records?)\b/i],
    detail: "Each plot records the crop grown, planting date, and season, so readings and watering history stay attached to it.",
    need: "Keep a history per plot and crop",
  },
  {
    id: "dashboard",
    name: "Farm dashboard & history",
    patterns: [/\b(dashboards?|reports?|history|charts?|graphs?|analytics|insights?)\b/i],
    detail: "A dashboard shows the latest reading per plot, watering history, and trends over the season.",
    need: "See every plot at a glance",
    internal: true,
    metric: { metric: "Daily active plots viewed", detail: "Share of plots checked in the dashboard each day." },
  },
  {
    id: "device-management",
    name: "Sensor device management",
    patterns: [/\b(devices?|nodes?|gateway|sensors?|battery|firmware|connectivity|lorawan|lora)\b/i],
    detail: "Each sensor node is registered to a plot, with battery level, last seen time, and offline alerts tracked.",
    need: "Know which sensors are alive and where they are installed",
    internal: true,
  },
  {
    id: "water-level",
    name: "Water source level monitoring",
    patterns: [/\b(water (?:tank|level|source)|tank level|borewell|reservoir|sump)\b/i],
    detail: "Water level in the tank or reservoir is measured so irrigation stops before the source runs dry.",
    need: "Avoid running the pump dry",
  },
];

export const agricultureDomain: DomainDefinition = {
  id: "agriculture",
  label: "Agriculture & IoT monitoring",
  summary: "Sensor-based systems that monitor fields, crops, and water, and automate irrigation.",
  signals: [
    { pattern: /\b(agricultur\w*|farming|farmers?|farms?|horticulture|plantation|greenhouse|crop cycles?|crops?)\b/i, weight: 7, label: "agriculture" },
    { pattern: /\b(soil moisture|soil (?:sensor|health|ph)|irrigation|drip|water (?:pump|motor|valve))\b/i, weight: 6, label: "soil and irrigation" },
    { pattern: /\b(iot|sensor nodes?|sensors?|microcontrollers?|esp32|arduino|raspberry pi|lorawan|lora|mqtt)\b/i, weight: 3, label: "IoT sensors" },
    { pattern: /\b(fields?|plots?|greenhouse|monitor (?:the )?(?:crops?|fields?|land)|farm monitoring)\b/i, weight: 2, label: "field monitoring" },
  ],
  features,
  nfrs: [
    {
      id: "outdoor-reliability",
      title: "Reliable in field conditions",
      detail:
        "Devices keep reporting through heat, dust, and unstable power, buffer readings while offline, and resend them when the connection returns.",
    },
    {
      id: "low-power",
      title: "Low power consumption",
      detail:
        "Sensor nodes report on an interval that keeps battery life practical, with low-power modes between readings and battery level visible.",
    },
    {
      id: "alert-timeliness",
      title: "Timely alerts",
      detail:
        "Threshold breaches and offline devices raise an alert within minutes over SMS or push, with retries if delivery fails.",
    },
    {
      id: "pump-safety",
      title: "Safe pump operation",
      detail:
        "Pumps stop when the water source is low or a run exceeds a maximum duration, and a manual override is always available.",
    },
  ],
  metrics: [
    { id: "water-saved", metric: "Water used per irrigation cycle", detail: "Average litres used per cycle after thresholds are tuned." },
    { id: "alert-latency", metric: "Time to notify after a threshold breach", detail: "Average time between a breach and the alert reaching the farmer." },
    { id: "device-uptime", metric: "Sensor reporting uptime", detail: "Share of expected readings received from installed nodes." },
    { id: "yield-outcome", metric: "Crop loss avoided", detail: "Reduction in crop loss attributed to late or missed watering." },
  ],
  constraints: [
    {
      label: "Field & connectivity",
      kind: "connectivity",
      missing: "Not specified — confirm field size, distance from the gateway, and whether Wi-Fi, LoRa, or mobile data is available.",
    },
    {
      label: "Hardware",
      kind: "hardware",
      missing: "Not specified — confirm which sensors, controllers, pumps, and power sources are already installed.",
    },
    {
      label: "Budget",
      kind: "budget",
      missing: "Not specified — confirm the budget per node and for hosting.",
    },
    {
      label: "Timeline",
      kind: "timeline",
      missing: "Not specified — confirm the season or date the system must be live for.",
    },
  ],
  defaultAudience: {
    name: "Farmers and field managers",
    description: "People responsible for watering, monitoring crops, and keeping equipment running.",
    needs: ["Know soil and water conditions without walking the field", "Water on time automatically", "Be alerted before a crop is lost"],
  },
  audienceOptions: [
    { value: "farmers", label: "Farmers and growers", hint: "Own and run the land" },
    { value: "managers", label: "Farm managers", hint: "Oversee several plots and workers" },
    { value: "agronomists", label: "Agronomists", hint: "Advise on crops and watering" },
    { value: "technicians", label: "Field technicians", hint: "Install and maintain sensors" },
  ],
  audienceProfiles: {
    farmers: {
      name: "Farmers and growers",
      description: "People who water the fields and need simple status and alerts on a phone.",
      needs: ["See whether each plot needs water", "Get an alert when something is wrong"],
    },
    managers: {
      name: "Farm managers",
      description: "People supervising several plots, workers, and irrigation schedules.",
      needs: ["See every plot in one view", "Track water use across the season"],
    },
    agronomists: {
      name: "Agronomists",
      description: "Advisers who tune thresholds against crop type and season.",
      needs: ["Review moisture trends per crop", "Adjust thresholds with evidence"],
    },
    technicians: {
      name: "Field technicians",
      description: "People installing and maintaining sensors, pumps, and gateways.",
      needs: ["See which devices are offline", "Register and calibrate new nodes"],
    },
  },
  answers: {
    features: {
      sensors: {
        "soil-moisture": {
          title: "Soil moisture monitoring",
          detail: "Soil moisture is measured per plot at a fixed interval and stored with plot and timestamp.",
          need: "Know when the soil is dry",
          metric: { metric: "Reading freshness", detail: "Share of plots whose latest reading is within the expected interval." },
        },
        "temperature-humidity": {
          title: "Temperature & humidity monitoring",
          detail: "Air temperature and humidity are recorded alongside soil readings.",
          need: "Track conditions that affect growth",
        },
        "water-level": {
          title: "Water source level monitoring",
          detail: "Water level in the tank or reservoir is measured so irrigation stops before the source runs dry.",
          need: "Avoid running the pump dry",
        },
        rainfall: {
          title: "Rainfall monitoring",
          detail: "Rainfall is recorded per day and used to skip watering when the soil is already wet.",
          need: "Skip watering when it has rained",
        },
        sunlight: {
          title: "Light level monitoring",
          detail: "Light exposure is recorded per plot to correlate with growth and watering needs.",
          need: "Understand light conditions per plot",
        },
      },
      irrigation: {
        "manual-remote": {
          title: "Remote manual pump control",
          detail: "Farmers start and stop the pump from the app, with the run recorded against the plot.",
          need: "Control the pump without being on site",
        },
        "threshold-auto": {
          title: "Threshold-based automatic irrigation",
          detail: "Pumps or valves start when soil moisture drops below the configured threshold and stop when it recovers.",
          need: "Water automatically when the soil is dry",
          metric: { metric: "Irrigation runs triggered automatically", detail: "Share of watering cycles started by thresholds rather than manually." },
        },
        schedule: {
          title: "Scheduled watering",
          detail: "Watering runs on a defined schedule per plot, with a skip when soil moisture is already sufficient.",
          need: "Water on a fixed routine",
        },
        "monitoring-only": {
          title: "Monitoring only",
          detail: "The first release only reports readings and alerts; irrigation stays manual and outside the system.",
          need: "Understand conditions before automating",
          priority: "Should have",
        },
      },
      alerts: {
        "dry-soil": {
          title: "Dry-soil alerts",
          detail: "An alert is sent when soil moisture stays below the threshold for the plot's crop.",
          need: "Be told when a plot needs water",
        },
        "water-low": {
          title: "Low water alerts",
          detail: "An alert is sent when the tank or water source falls below a safe level.",
          need: "Know before the water runs out",
        },
        "device-offline": {
          title: "Device offline alerts",
          detail: "An alert is sent when a sensor node stops reporting beyond its expected interval.",
          need: "Know when a sensor stops working",
        },
        "pump-fault": {
          title: "Pump fault alerts",
          detail: "An alert is sent when a pump fails to start, runs too long, or draws abnormal current.",
          need: "Know when a pump is failing",
        },
        "weather-alert": {
          title: "Weather alerts",
          detail: "Forecast warnings such as heavy rain or heat are sent so watering can be adjusted.",
          need: "Plan around upcoming weather",
        },
      },
      hardware: {
        "esp32-arduino": {
          title: "ESP32 or Arduino controller",
          detail: "An ESP32 or Arduino node reads the sensors and switches the pump relay, reporting over Wi-Fi or LoRa.",
          need: "A cheap controller that fits the field",
        },
        "raspberry-gateway": {
          title: "Raspberry Pi gateway",
          detail: "A Raspberry Pi or similar gateway collects readings from nearby nodes and forwards them to the server.",
          need: "Connect distant nodes through one gateway",
        },
        "lora-mesh": {
          title: "LoRa long-range nodes",
          detail: "Low-power LoRa nodes report over long distances where Wi-Fi does not reach.",
          need: "Cover a large field without Wi-Fi",
        },
        wifi: {
          title: "Wi-Fi connectivity",
          detail: "Nodes connect through an existing Wi-Fi network at the farm.",
          need: "Use the existing network",
        },
        "gsm-sim": {
          title: "GSM / 4G SIM connectivity",
          detail: "Nodes use a mobile SIM to reach the server where no local network exists.",
          need: "Work on remote fields without Wi-Fi",
        },
        "solar-power": {
          title: "Solar power with battery",
          detail: "Nodes and the gateway run from a small solar panel and battery with the charge level reported.",
          need: "Run without mains electricity",
        },
      },
      "water-followup": {
        ultrasonic: {
          title: "Ultrasonic tank level sensing",
          detail: "A non-contact ultrasonic sensor measures the water level from the top of the tank and reports it with each reading cycle.",
          need: "Know the water level without a float in the tank",
        },
        "float-switch": {
          title: "Float switch level detection",
          detail: "Full and empty float switches report tank state and trigger the pump cut-off.",
          need: "Simple, reliable full and empty detection",
        },
        "pressure-sensor": {
          title: "Pressure or depth level sensing",
          detail: "A submerged pressure sensor reports a continuous depth reading for the tank or reservoir.",
          need: "A continuous level reading from a submerged sensor",
        },
        "tank-full-alert": {
          title: "Tank-full alerts",
          detail: "An alert is sent when the tank reaches full so the pump can be stopped.",
          need: "Stop pumping before the tank overflows",
        },
        "tank-low-alert": {
          title: "Low-water alerts",
          detail: "An alert is sent when the tank or source falls below a safe level.",
          need: "Know before the water runs out",
        },
        "auto-motor-control": {
          title: "Automatic motor control by tank level",
          detail: "The pump starts when the tank is low and stops when it is full, with a maximum run time and manual override.",
          need: "Fill the tank without watching the pump",
        },
      },
      quality: {
        "durable-hardware": {
          title: "Weatherproof hardware",
          detail: "Enclosures and cabling are rated for outdoor heat, dust, and rain, and readings stay stable across conditions.",
        },
        "offline-buffer": {
          title: "Offline reading buffer",
          detail: "Readings are stored locally when the connection drops and uploaded in order once it returns.",
        },
        "low-power": {
          title: "Low power consumption",
          detail: "Nodes report on an interval that keeps battery life practical and expose battery level in the dashboard.",
        },
        "accurate-readings": {
          title: "Calibrated, accurate readings",
          detail: "Sensors are calibrated per plot and readings outside plausible ranges are flagged rather than stored silently.",
        },
      },
    },
    users: {
      users: {
        farmers: {
          name: "Farmers and growers",
          description: "People who water the fields and need simple status and alerts on a phone.",
          needs: ["See whether each plot needs water", "Get an alert when something is wrong"],
        },
        managers: {
          name: "Farm managers",
          description: "People supervising several plots, workers, and irrigation schedules.",
          needs: ["See every plot in one view", "Track water use across the season"],
        },
        agronomists: {
          name: "Agronomists",
          description: "Advisers who tune thresholds against crop type and season.",
          needs: ["Review moisture trends per crop", "Adjust thresholds with evidence"],
        },
        technicians: {
          name: "Field technicians",
          description: "People installing and maintaining sensors, pumps, and gateways.",
          needs: ["See which devices are offline", "Register and calibrate nodes"],
        },
      },
    },
    integrations: {
      integrations: {
        "sms-gateway": {
          name: "SMS gateway",
          detail: "An SMS provider sends threshold and offline alerts where farmers may not have the app open.",
        },
        "weather-api": {
          name: "Weather API",
          detail: "A weather service supplies rainfall and forecast data per field location.",
        },
        "mqtt-broker": {
          name: "MQTT broker",
          detail: "Nodes publish readings over MQTT and the server subscribes, storing readings and evaluating thresholds.",
        },
        "farm-records": {
          name: "Existing farm records",
          detail: "Plots and crop cycles imported from an existing spreadsheet or farm management system.",
        },
      },
    },
    ignored: {
      integrations: ["none"],
      quality: ["not-sure"],
    },
  },
  problem: (ctx) =>
    `Field conditions are checked by walking the land, and watering depends on routine rather than readings, so water is wasted and dry periods are noticed late${
      ctx.featureNames.length > 0 ? ` — the request asks for ${ctx.featureNames.slice(0, 3).map((name) => name.toLowerCase()).join(", ")}` : ""
    }.`,
  outcome: () =>
    "Farmers see field conditions remotely, are alerted before a crop is stressed, and water only when the soil actually needs it.",
  title: ({ input }) => {
    if (/\b(irrigation|drip|water pump)\b/i.test(input)) return "Smart Irrigation Monitoring System";
    if (/\b(greenhouse|polyhouse)\b/i.test(input)) return "Greenhouse Monitoring System";
    return "Smart Agriculture Monitoring System";
  },
  technology: (ctx) => [
    {
      label: "Platform",
      value:
        ctx.platform.id !== "unknown"
          ? `${ctx.platform.label} for the farmer, with a web dashboard for review.`
          : "A mobile-friendly dashboard for farmers plus a small admin view for plots and devices.",
      source: ctx.platform.id !== "unknown" ? "input" : "assumed",
    },
    {
      label: "Devices & connectivity",
      value: "ESP32 or Arduino sensor nodes with soil moisture sensors, relay control for the pump, and Wi-Fi or LoRa reporting.",
      source: "assumed",
    },
    {
      label: "Application stack",
      value: "A Next.js application with a relational database storing plots, devices, readings, and irrigation events.",
      source: "assumed",
    },
    {
      label: "Data ingest",
      value: "Readings posted over HTTPS or MQTT, validated per device, and evaluated against thresholds on the server.",
      source: "assumed",
    },
    {
      label: "Alerts",
      value: "Push notifications with SMS fallback for threshold breaches and offline devices.",
      source: "assumed",
    },
  ],
  openQuestions: {
    constraints: ["How large are the fields, and which connectivity, power, and hardware constraints apply?"],
    platform: ["Should farmers use a mobile app or a simple web dashboard, and who manages devices and plots?"],
    integrations: ["Which MQTT broker, SMS gateway, or weather service must the first release connect to?"],
    metrics: ["Which measures matter most — water saved, alert response time, or sensor uptime?"],
    nonFunctional: ["How often must readings arrive, and how long must nodes run on battery?"],
    problem: ["What happens today when the soil dries out or a pump fails — what gets missed?"],
    users: ["Who checks the readings — farmers, farm managers, agronomists, or field technicians?"],
  },
  questions: [
    {
      id: "q-ag-users",
      field: "users",
      dimension: "users",
      order: 20,
      priority: 96,
      kind: "multi",
      prompt: "Who will use the farm monitoring system?",
      help: "Select every group that needs access. Each group gets a different view and permissions.",
      options: [
        { value: "farmers", label: "Farmers and growers", hint: "Check plots and start watering" },
        { value: "managers", label: "Farm managers", hint: "Oversee several plots and workers" },
        { value: "agronomists", label: "Agronomists", hint: "Tune thresholds against crop type" },
        { value: "technicians", label: "Field technicians", hint: "Install and maintain sensors" },
      ],
      allowOther: true,
      otherLabel: "Another group",
    },
    {
      id: "q-ag-sensors",
      field: "sensors",
      dimension: "functional",
      order: 30,
      priority: 95,
      kind: "multi",
      prompt: "Which conditions should the sensors monitor?",
      help: "Select every measurement the first release needs. Only selected items become requirements.",
      options: [
        { value: "soil-moisture", label: "Soil moisture", hint: "Moisture level per plot" },
        { value: "temperature-humidity", label: "Temperature and humidity", hint: "Air conditions in the field" },
        { value: "water-level", label: "Water tank or source level", hint: "Tank, borewell, or reservoir" },
        { value: "rainfall", label: "Rainfall", hint: "Daily rain to skip watering" },
        { value: "sunlight", label: "Light level", hint: "Light exposure per plot" },
      ],
      allowOther: true,
      otherLabel: "Another measurement",
    },
    {
      id: "q-ag-irrigation",
      field: "irrigation",
      dimension: "functional",
      order: 40,
      priority: 94,
      kind: "multi",
      prompt: "How should irrigation be controlled?",
      help: "Select how pumps or valves should operate. Monitoring-only is a valid first release.",
      options: [
        { value: "manual-remote", label: "Manual control from the app", hint: "Start and stop the pump remotely" },
        { value: "threshold-auto", label: "Automatic when the soil is dry", hint: "Start below a moisture threshold" },
        { value: "schedule", label: "Scheduled watering", hint: "Fixed routine per plot" },
        { value: "monitoring-only", label: "Monitoring only", hint: "Report readings, no pump control yet" },
      ],
      allowOther: true,
      otherLabel: "Another control method",
    },
    {
      id: "q-ag-alerts",
      field: "alerts",
      dimension: "functional",
      order: 45,
      priority: 90,
      kind: "multi",
      prompt: "Which alerts should farmers receive?",
      help: "Select every alert the first release needs to send.",
      options: [
        { value: "dry-soil", label: "Dry-soil alert", hint: "Moisture below the crop threshold" },
        { value: "water-low", label: "Low water alert", hint: "Tank or source level too low" },
        { value: "device-offline", label: "Sensor offline alert", hint: "A node stops reporting" },
        { value: "pump-fault", label: "Pump fault alert", hint: "Pump fails to start or runs too long" },
        { value: "weather-alert", label: "Weather alert", hint: "Heavy rain or heat warning" },
      ],
      allowOther: true,
      otherLabel: "Another alert",
    },
    {
      id: "q-ag-hardware",
      field: "hardware",
      dimension: "platform",
      order: 55,
      priority: 92,
      kind: "multi",
      prompt: "What hardware and connectivity are required?",
      help: "This decides the technical architecture and installation work. Choose 'Not decided yet' if you want it left open.",
      options: [
        { value: "esp32-arduino", label: "ESP32 or Arduino controller", hint: "Reads sensors and switches the pump" },
        { value: "raspberry-gateway", label: "Raspberry Pi gateway", hint: "Collects readings from nearby nodes" },
        { value: "lora-mesh", label: "LoRa long-range nodes", hint: "Long distances without Wi-Fi" },
        { value: "wifi", label: "Wi-Fi connectivity", hint: "Uses an existing farm network" },
        { value: "gsm-sim", label: "GSM / 4G SIM connectivity", hint: "Mobile data for remote fields" },
        { value: "solar-power", label: "Solar power with battery", hint: "Runs without mains electricity" },
      ],
      allowOther: true,
      otherLabel: "Another device or connection",
    },
    {
      id: "q-ag-quality",
      field: "quality",
      dimension: "nonFunctional",
      order: 50,
      priority: 84,
      kind: "multi",
      prompt: "Which reliability needs matter most in the field?",
      help: "Select any that apply. These become non-functional requirements.",
      options: [
        { value: "durable-hardware", label: "Weatherproof hardware", hint: "Heat, dust, and rain resistance" },
        { value: "offline-buffer", label: "Offline reading buffer", hint: "Store and resend when the link returns" },
        { value: "low-power", label: "Low power consumption", hint: "Practical battery life" },
        { value: "accurate-readings", label: "Calibrated, accurate readings", hint: "Per-plot calibration and range checks" },
        { value: "not-sure", label: "Not sure — use sensible defaults", hint: "Apply the standard baseline" },
      ],
      allowOther: true,
      otherLabel: "Another reliability need",
    },
    {
      id: "q-ag-water-followup",
      field: "water-followup",
      dimension: "functional",
      order: 76,
      priority: 99,
      kind: "multi",
      prompt: "How should the water tank or source level be monitored?",
      help: "This follow-up appears because water-level monitoring was selected.",
      options: [
        { value: "ultrasonic", label: "Ultrasonic level sensor", hint: "Non-contact reading from the top of the tank" },
        { value: "float-switch", label: "Float switch", hint: "Full and empty switches at fixed heights" },
        { value: "pressure-sensor", label: "Pressure or depth sensor", hint: "Submerged sensor measuring depth" },
        { value: "tank-full-alert", label: "Tank-full alerts", hint: "Notify when the tank is full" },
        { value: "tank-low-alert", label: "Low-water alerts", hint: "Notify and stop the pump when low" },
        { value: "auto-motor-control", label: "Automatic motor control", hint: "Start and stop the pump from the level" },
      ],
      allowOther: true,
      otherLabel: "Another method",
      followUp: true,
      when: (ctx) =>
        ctx.picked("sensors", "water-level") || ctx.picked("alerts", "water-low") || ctx.featureIds.has("water-level"),
    },
    {
      id: "q-ag-integrations",
      field: "integrations",
      dimension: "integrations",
      order: 60,
      priority: 82,
      kind: "multi",
      prompt: "Does the system need to connect to other services?",
      help: "Select all that apply, or choose 'None — standalone'.",
      options: [
        { value: "sms-gateway", label: "SMS gateway", hint: "Alerts by text message" },
        { value: "weather-api", label: "Weather API", hint: "Rainfall and forecast data" },
        { value: "mqtt-broker", label: "MQTT broker", hint: "Device messaging layer" },
        { value: "farm-records", label: "Existing farm records", hint: "Import plots and crop cycles" },
        { value: "none", label: "None — standalone", hint: "No external connections in the first release" },
      ],
      allowOther: true,
      otherLabel: "Another service",
    },
    {
      id: "q-ag-constraints",
      field: "constraints",
      dimension: "constraints",
      order: 80,
      priority: 74,
      kind: "text",
      prompt: "What constraints should the brief respect?",
      help: "Field size, connectivity, installed hardware, season deadline, or budget. One line is enough.",
      placeholder: "e.g. 5 acres, no Wi-Fi in the field, budget around $60 per node, needed before the next sowing season",
      maxLength: 600,
    },
    {
      id: "q-ag-problem",
      field: "problem",
      dimension: "problem",
      order: 10,
      priority: 68,
      kind: "text",
      prompt: "What problem should the monitoring system solve?",
      help: "One or two sentences about how watering and field checks work today and where they break down.",
      placeholder: "e.g. Workers walk the fields to check soil, watering happens on a fixed routine, and crops are lost when a pump fails unnoticed.",
      maxLength: 600,
      when: (ctx) => ctx.finding("problem").status !== "found",
    },
  ],
};
