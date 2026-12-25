/* ============================================================
   VECTOR EDGE - SERVICE & RECORD LABEL RANGE: DESIGN DATA
   Adding a design is an edit here only - the engine
   (ve-designer-labels.js) draws everything from these objects.

   A design: { id, title, trade, mount, reg?, rows }
     mount: windscreen | under-bonnet | equipment | wall  (sets the material and the note)
     reg:   true where the work is a regulated inspection - the page then says the label
            is a record and reminder, not a certificate
   A row is a short string, fields split by "|":
     L|label|unit            write-on line (unit printed at the end, optional)
     B|label                 bordered write-on box
     D|label                 date boxes  __/__/__
     S|label                 section break
     T|text                  printed text, one line
     G|label|a;b;c|Yes;No    checkbox grid: items down, columns across
   Wording rule: "record", "reminder", "next due" - never certified, approved or compliant.
   ============================================================ */
(function (VED) {
  'use strict';
  VED.LABELS = {
    trades: {
      automotive: 'Automotive', motorcycle: 'Motorcycle', fleet: 'Commercial vehicle and fleet', plant: 'Plant, tools and site',
      gas: 'Gas, heating and plumbing', electrical: 'Electrical', fire: 'Fire and safety', access: 'Machinery and access',
      property: 'Property and facilities', other: 'Other trades'
    },
    designs: [
      /* ---------- Automotive ---------- */
      { id: 'oil-filter-change', title: 'Oil & filter change', trade: 'automotive', mount: 'windscreen', rows: ['L|At mileage|miles', 'D|Date', 'G|Filters changed|Air filter;Oil filter;Pollen filter;Fuel filter|Yes;No', 'S|Next oil change', 'D|Due date', 'L|Or at|miles', 'B|Oil used'] },
      { id: 'next-service-due', title: 'Next service due', trade: 'automotive', mount: 'windscreen', rows: ['D|Serviced on', 'L|At mileage|miles', 'G|Service type|Interim;Full;Major|✓', 'S|Next service', 'D|Due date', 'L|Or at|miles'] },
      { id: 'cambelt', title: 'Cambelt / timing belt', trade: 'automotive', mount: 'under-bonnet', rows: ['D|Replaced on', 'L|At mileage|miles', 'G|Also replaced|Water pump;Tensioner;Idler pulleys;Aux belt|Yes;No', 'S|Next replacement', 'D|Due date', 'L|Or at|miles'] },
      { id: 'timing-chain', title: 'Timing chain', trade: 'automotive', mount: 'under-bonnet', rows: ['D|Replaced on', 'L|At mileage|miles', 'G|Kit included|Chain;Guides;Tensioner;Sprockets|Yes;No', 'B|Notes', 'S|Next check', 'L|At|miles'] },
      { id: 'air-con-service', title: 'Air-con service', trade: 'automotive', mount: 'under-bonnet', rows: ['D|Date', 'L|At mileage|miles', 'G|Refrigerant|R134a;R1234yf|✓', 'L|Gas weight|g', 'L|Oil type and amount', 'G|Work done|UV dye added;Cabin sanitised;System cleaned;Compressor checked;Condenser checked|Yes;No', 'S|Next air-con service', 'D|Due date'] },
      { id: 'brake-fluid', title: 'Brake fluid change', trade: 'automotive', mount: 'under-bonnet', rows: ['D|Changed on', 'L|At mileage|miles', 'G|Fluid|DOT 4;DOT 5.1;DOT 4 LV|✓', 'S|Next change', 'D|Due date'] },
      { id: 'coolant', title: 'Coolant & antifreeze', trade: 'automotive', mount: 'under-bonnet', rows: ['D|Changed on', 'L|At mileage|miles', 'L|Coolant type', 'L|Protected to|°C', 'S|Next change', 'D|Due date'] },
      { id: 'wheel-nut-retorque', title: 'Wheel nut re-torque', trade: 'automotive', mount: 'windscreen', rows: ['D|Wheels fitted', 'L|At mileage|miles', 'L|Torque|Nm', 'S|Re-torque due', 'L|After|miles', 'T|Return within 50–100 miles'] },
      { id: 'battery-fitted', title: 'Battery fitted', trade: 'automotive', mount: 'under-bonnet', rows: ['D|Fitted on', 'L|Battery type', 'L|Capacity|Ah', 'L|Cold crank|A', 'G|Battery registered to car|Yes;Not needed|✓', 'L|Warranty months'] },
      { id: 'dpf-regeneration', title: 'DPF regeneration', trade: 'automotive', mount: 'windscreen', rows: ['D|Date', 'L|At mileage|miles', 'G|Work done|Forced regen;Clean;Additive|Yes;No', 'L|Soot load after|%', 'S|Next check', 'D|Due date'] },
      { id: 'clutch-replacement', title: 'Clutch replacement', trade: 'automotive', mount: 'under-bonnet', rows: ['D|Fitted on', 'L|At mileage|miles', 'G|Parts fitted|Clutch kit;Flywheel;Slave cylinder;Release bearing|Yes;No', 'B|Notes'] },
      { id: 'gearbox-oil', title: 'Gearbox & transmission oil', trade: 'automotive', mount: 'under-bonnet', rows: ['D|Changed on', 'L|At mileage|miles', 'G|Gearbox|Manual;Automatic;DSG / dual-clutch|✓', 'L|Oil used', 'S|Next change', 'L|At|miles'] },
      { id: 'adblue', title: 'AdBlue refill', trade: 'automotive', mount: 'windscreen', rows: ['D|Refilled on', 'L|At mileage|miles', 'L|Litres added|L', 'S|Next refill', 'L|At about|miles'] },
      { id: 'wheel-alignment', title: 'Wheel alignment', trade: 'automotive', mount: 'windscreen', rows: ['D|Aligned on', 'L|At mileage|miles', 'G|Done|Front;Rear;Four-wheel|✓', 'S|Next check', 'D|Due date'] },
      { id: 'tyre-hotel', title: 'Tyre storage', trade: 'automotive', mount: 'equipment', rows: ['L|Registration', 'L|Make and model', 'L|Tyre size', 'G|Set|Summer;Winter;All-season|✓', 'D|Stored on', 'L|Location'] },
      { id: 'tyres-fitted', title: 'Tyres fitted', trade: 'automotive', mount: 'windscreen', rows: ['D|Fitted on', 'L|At mileage|miles', 'L|Tyre size', 'S|Tread depth (mm)', 'L|Front left|mm', 'L|Front right|mm', 'L|Rear left|mm', 'L|Rear right|mm'] },
      { id: 'windscreen-chip', title: 'Windscreen chip repair', trade: 'automotive', mount: 'windscreen', rows: ['D|Repaired on', 'L|Number of chips', 'B|Where on the screen'] },
      { id: 'mot-reminder', title: 'MOT reminder', trade: 'automotive', mount: 'windscreen', rows: ['L|Registration', 'S|Next MOT due', 'D|Date', 'T|Book early to avoid the rush'] },
      { id: 'vehicle-health-check', title: 'Vehicle health check', trade: 'automotive', mount: 'windscreen', rows: ['D|Checked on', 'L|At mileage|miles', 'G|Result|Tyres;Brakes;Lights;Wipers;Fluids;Battery;Suspension;Exhaust|OK;Soon;Now', 'B|Advised work'] },
      { id: 'valet-detail', title: 'Valet & detail record', trade: 'automotive', mount: 'windscreen', rows: ['D|Date', 'G|Package|Mini;Full;Detail;Machine polish|✓', 'B|Notes', 'S|Next valet', 'D|Due date'] },
      { id: 'ceramic-coating', title: 'Ceramic coating record', trade: 'automotive', mount: 'windscreen', rows: ['D|Applied on', 'L|Product used', 'L|Expected life|years', 'S|Next maintenance wash', 'D|Due date', 'T|Wash by hand only for 7 days'] },
      { id: 'remap-record', title: 'Remap record', trade: 'automotive', mount: 'under-bonnet', rows: ['D|Mapped on', 'L|At mileage|miles', 'L|Stage'], tall: false },
      { id: 'ev-battery-health', title: 'EV battery health check', trade: 'automotive', mount: 'windscreen', rows: ['D|Checked on', 'L|At mileage|miles', 'L|State of health|%', 'L|Usable capacity|kWh', 'G|Cell balance|Good;Fair;Poor|✓', 'S|Next check', 'D|Due date'] },
      { id: 'lpg-check', title: 'LPG system check', trade: 'automotive', mount: 'under-bonnet', rows: ['D|Checked on', 'L|At mileage|miles', 'G|Work done|Filters;Leak test;Vaporiser;Injectors|Yes;No', 'S|Next check', 'D|Due date'] },

      /* ---------- Motorcycle ---------- */
      { id: 'chain-sprocket', title: 'Chain & sprocket', trade: 'motorcycle', mount: 'equipment', rows: ['D|Fitted on', 'L|At mileage|miles', 'L|Chain', 'L|Front / rear teeth', 'S|Next check', 'L|At|miles'] },
      { id: 'fork-service', title: 'Fork service', trade: 'motorcycle', mount: 'equipment', rows: ['D|Serviced on', 'L|At mileage|miles', 'G|Done|Oil;Seals;Dust seals;Bushes|Yes;No', 'L|Oil weight', 'S|Next service', 'L|At|miles'] },
      { id: 'moto-tyres', title: 'Motorcycle tyres fitted', trade: 'motorcycle', mount: 'equipment', rows: ['D|Fitted on', 'L|At mileage|miles', 'L|Front tyre', 'L|Rear tyre', 'L|Pressures F / R|psi'] },
      { id: 'valve-clearance', title: 'Valve clearance', trade: 'motorcycle', mount: 'equipment', rows: ['D|Checked on', 'L|At mileage|miles', 'L|Inlet|mm', 'L|Exhaust|mm', 'G|Shims changed|Yes;No|✓', 'S|Next check', 'L|At|miles'] },
      { id: 'winter-storage', title: 'Winter storage', trade: 'motorcycle', mount: 'equipment', rows: ['D|Stored on', 'G|Prepared|Fuel stabiliser;Battery on charge;Tyres inflated;Covered|Yes;No', 'S|Back on the road', 'D|Date'] },

      /* ---------- Commercial vehicle and fleet ---------- */
      { id: 'tacho-reminder', title: 'Tachograph calibration reminder', trade: 'fleet', mount: 'windscreen', reg: true, rows: ['L|Registration', 'D|Last calibration', 'S|Next calibration due', 'D|Date', 'T|Reminder only: see the calibration plaque'] },
      { id: 'pmi-due', title: 'PMI inspection due', trade: 'fleet', mount: 'windscreen', reg: true, rows: ['L|Registration', 'D|Last inspection', 'L|At mileage|miles', 'S|Next PMI due', 'D|Date', 'L|Interval|weeks'] },
      { id: 'tail-lift-loler', title: 'Tail lift LOLER reminder', trade: 'fleet', mount: 'equipment', reg: true, rows: ['L|Registration', 'L|Tail lift make', 'D|Last examined', 'S|Next thorough examination', 'D|Due date'] },
      { id: 'fridge-unit', title: 'Fridge unit service', trade: 'fleet', mount: 'equipment', rows: ['L|Unit make and model', 'D|Serviced on', 'L|Engine hours|h', 'S|Next service', 'D|Due date', 'L|Or at|h'] },
      { id: 'driver-daily-check', title: 'Driver daily check reminder', trade: 'fleet', mount: 'windscreen', rows: ['T|Before every journey:', 'G|Check|Tyres and wheels;Lights;Mirrors;Wipers and washers;Fluid leaks;Load secure|✓', 'T|Report defects before driving'] },

      /* ---------- Plant, tools and site ---------- */
      { id: 'pat-record', title: 'PAT test record', trade: 'plant', mount: 'equipment', reg: true, rows: ['L|Asset no.', 'D|Tested on', 'G|Result|Pass;Fail|✓', 'L|Tested by', 'S|Next test due', 'D|Date'] },
      { id: 'calibration-record', title: 'Calibration record', trade: 'plant', mount: 'equipment', reg: true, rows: ['L|Instrument', 'L|Serial no.', 'D|Calibrated on', 'L|Record ref.', 'S|Next calibration due', 'D|Date'] },
      { id: 'ladder-inspection', title: 'Ladder inspection', trade: 'plant', mount: 'equipment', reg: true, rows: ['L|Ladder ID', 'D|Inspected on', 'G|Result|Fit for use;Remove from use|✓', 'L|Inspected by', 'S|Next inspection', 'D|Due date'] },
      { id: 'harness-inspection', title: 'Harness & fall arrest', trade: 'plant', mount: 'equipment', reg: true, rows: ['L|Equipment ID', 'D|Inspected on', 'G|Type|Harness;Lanyard;Fall arrest block|✓', 'L|Inspected by', 'S|Next inspection', 'D|Due date'] },
      { id: 'lifting-loler', title: 'Lifting equipment LOLER reminder', trade: 'plant', mount: 'equipment', reg: true, rows: ['L|Equipment ID', 'L|Safe working load|kg', 'D|Last examined', 'S|Next thorough examination', 'D|Due date'] },
      { id: 'abrasive-wheel', title: 'Abrasive wheel change', trade: 'plant', mount: 'equipment', rows: ['L|Machine', 'D|Wheel changed on', 'L|Wheel max speed|rpm', 'L|Changed by'] },

      /* ---------- Gas, heating and plumbing ---------- */
      { id: 'boiler-service', title: 'Boiler service record', trade: 'gas', mount: 'equipment', reg: true, rows: ['D|Serviced on', 'L|Engineer', 'L|Gas Safe no.', 'G|Checked|Flue;Combustion;Pressure;Safety devices|OK;Fault', 'S|Next service due', 'D|Date'] },
      { id: 'landlord-gas-reminder', title: 'Landlord gas safety reminder', trade: 'gas', mount: 'wall', reg: true, rows: ['L|Property', 'D|Last check', 'S|Next gas safety check due', 'D|Date', 'T|Reminder only: keep the record from your engineer'] },
      { id: 'unvented-cylinder', title: 'Unvented cylinder service', trade: 'gas', mount: 'equipment', reg: true, rows: ['D|Serviced on', 'L|Engineer', 'G|Checked|Expansion vessel;PRV;T&P valve;Discharge pipe|OK;Fault', 'S|Next service', 'D|Due date'] },
      { id: 'heat-pump', title: 'Heat pump service', trade: 'gas', mount: 'equipment', rows: ['D|Serviced on', 'L|Engineer', 'L|System pressure|bar', 'G|Checked|Filters;Glycol;Refrigerant;Controls|OK;Fault', 'S|Next service', 'D|Due date'] },
      { id: 'water-softener', title: 'Water softener & filter change', trade: 'gas', mount: 'equipment', rows: ['D|Changed on', 'G|Done|Filter cartridge;Salt;Resin clean|Yes;No', 'L|Hardness|ppm', 'S|Next change', 'D|Due date'] },
      { id: 'power-flush', title: 'Power flush record', trade: 'gas', mount: 'equipment', rows: ['D|Flushed on', 'L|Engineer', 'G|Added|Inhibitor;Magnetic filter|Yes;No', 'L|TDS before / after|ppm', 'S|Inhibitor check', 'D|Due date'] },

      /* ---------- Electrical ---------- */
      { id: 'eicr-reminder', title: 'EICR next inspection due', trade: 'electrical', mount: 'equipment', reg: true, rows: ['D|Last inspection', 'L|Electrician', 'L|Report ref.', 'S|Next inspection due', 'D|Date'] },
      { id: 'emergency-lighting', title: 'Emergency lighting test', trade: 'electrical', mount: 'wall', reg: true, rows: ['D|Last full test', 'L|Tested by', 'G|Test|Monthly flick;Annual 3-hour|✓', 'S|Next test due', 'D|Date'] },
      { id: 'fire-alarm-service', title: 'Fire alarm service', trade: 'electrical', mount: 'wall', reg: true, rows: ['D|Serviced on', 'L|Engineer', 'L|Panel', 'S|Next service due', 'D|Date', 'T|Weekly call point test is still needed'] },
      { id: 'solar-pv', title: 'Solar PV & inverter', trade: 'electrical', mount: 'equipment', rows: ['D|Installed on', 'L|Array size|kWp', 'L|Inverter', 'L|Installer', 'S|Next service', 'D|Due date'] },
      { id: 'ev-charger', title: 'EV charger install record', trade: 'electrical', mount: 'equipment', rows: ['D|Installed on', 'L|Charger model', 'L|Rating|kW', 'L|Circuit / RCD', 'L|Installer', 'S|Next inspection', 'D|Due date'] },
      { id: 'surge-protection', title: 'Surge protection check', trade: 'electrical', mount: 'equipment', rows: ['D|Checked on', 'L|Device', 'G|Status indicator|OK;Replace|✓', 'S|Next check', 'D|Due date'] },

      /* ---------- Fire and safety ---------- */
      { id: 'extinguisher-service', title: 'Fire extinguisher service', trade: 'fire', mount: 'equipment', reg: true, rows: ['L|Extinguisher no.', 'G|Type|Water;Foam;CO2;Powder;Wet chemical|✓', 'D|Serviced on', 'L|Engineer', 'S|Next service due', 'D|Date'] },
      { id: 'fire-door-record', title: 'Fire door inspection record', trade: 'fire', mount: 'wall', reg: true, rows: ['L|Door ref.', 'D|Inspected on', 'G|Checked|Closer;Seals;Gaps;Hinges;Signage|OK;Fault', 'S|Next inspection', 'D|Due date'] },
      { id: 'sprinkler-riser', title: 'Sprinkler & dry riser', trade: 'fire', mount: 'wall', reg: true, rows: ['L|System / riser ref.', 'D|Tested on', 'L|Engineer', 'S|Next test due', 'D|Date'] },
      { id: 'first-aid-check', title: 'First aid kit check', trade: 'fire', mount: 'wall', rows: ['L|Kit location', 'D|Checked on', 'L|Checked by', 'G|Restocked|Yes;No|✓', 'S|Next check', 'D|Due date', 'L|Earliest expiry'] },

      /* ---------- Machinery and access ---------- */
      { id: 'lift-inspection', title: 'Lift inspection reminder', trade: 'access', mount: 'wall', reg: true, rows: ['L|Lift ref.', 'D|Last examined', 'L|Engineer', 'S|Next thorough examination', 'D|Due date'] },
      { id: 'roller-shutter', title: 'Roller shutter & garage door', trade: 'access', mount: 'wall', rows: ['D|Serviced on', 'G|Checked|Springs;Cables;Motor;Safety edge|OK;Fault', 'L|Engineer', 'S|Next service', 'D|Due date'] },
      { id: 'gate-automation', title: 'Gate automation service', trade: 'access', mount: 'equipment', rows: ['D|Serviced on', 'G|Checked|Motors;Photocells;Safety edges;Force settings|OK;Fault', 'S|Next service', 'D|Due date'] },

      /* ---------- Property and facilities ---------- */
      { id: 'legionella-check', title: 'Water temperature check', trade: 'property', mount: 'wall', rows: ['L|Outlet', 'D|Checked on', 'L|Hot after 1 min|°C', 'L|Cold after 2 min|°C', 'L|Checked by', 'S|Next check', 'D|Due date'] },
      { id: 'pest-control', title: 'Pest control visit', trade: 'property', mount: 'wall', rows: ['D|Visited on', 'L|Technician', 'G|Found|Rodents;Insects;Birds;None|✓', 'S|Next visit', 'D|Due date'] },
      { id: 'meter-reading', title: 'Meter reading record', trade: 'property', mount: 'wall', rows: ['L|Meter serial', 'D|Date', 'L|Reading', 'D|Date', 'L|Reading', 'D|Date', 'L|Reading'] },

      /* ---------- Other trades ---------- */
      { id: 'lock-fitted', title: 'Lock fitted', trade: 'other', mount: 'wall', rows: ['D|Fitted on', 'L|Lock type', 'L|Keys supplied', 'L|Key code'] },
      { id: 'glazing-installed', title: 'Glazing installed', trade: 'other', mount: 'wall', rows: ['D|Installed on', 'L|Unit / order ref.', 'L|Guarantee|years', 'L|Installer'] },
      { id: 'gutter-roof', title: 'Gutter & roof service', trade: 'other', mount: 'wall', rows: ['D|Serviced on', 'G|Done|Gutters cleared;Downpipes;Roof checked;Moss treated|Yes;No', 'S|Next service', 'D|Due date'] },
      { id: 'chimney-sweep', title: 'Chimney sweep reminder', trade: 'other', mount: 'wall', rows: ['D|Swept on', 'G|Appliance|Open fire;Wood burner;Multi-fuel|✓', 'S|Next sweep due', 'D|Date'] },
      { id: 'septic-tank', title: 'Septic tank emptied', trade: 'other', mount: 'equipment', rows: ['D|Emptied on', 'L|Volume|L', 'L|Contractor', 'S|Next empty', 'D|Due date'] },
      { id: 'hvac-filter', title: 'HVAC filter change', trade: 'other', mount: 'equipment', rows: ['L|Unit', 'D|Changed on', 'L|Filter size / grade', 'S|Next change', 'D|Due date'] },
      { id: 'alarm-cctv', title: 'Alarm & CCTV service', trade: 'other', mount: 'wall', rows: ['D|Serviced on', 'G|Checked|Panel;Detectors;Batteries;Cameras;Recorder|OK;Fault', 'L|Engineer', 'S|Next service', 'D|Due date'] }
    ]
  };
})(window.VED = window.VED || {});
