export const workspaces = {
  kitchen: {
    id: 'kitchen',
    name: 'Kitchen',
    kicker: 'Baking bench',
    title: 'Classic tiramisu',
    summary:
      'Layer espresso-soaked ladyfingers with mascarpone cream. Point to scroll, and make a fist to change steps.',
    safety: 'This cream uses raw yolks. Keep the finished dish chilled.',
    listLabel: 'Ingredients',
    diagramTitle: 'Plating diagram',
    diagramCaption: 'Cross-section of the dish. Pinch-zoom stays sharp — it is a vector print.',
    items: [
      {
        id: 'yolks',
        label: 'Egg yolks',
        amount: '4 large',
        detail: 'Whisk with the sugar until the mixture is thick and pale.',
        aliases: ['egg yolks', 'yolks', 'eggs', 'egg'],
      },
      {
        id: 'sugar',
        label: 'Granulated sugar',
        amount: '100 g',
        detail: 'Ordinary white sugar is the right grain. Caster sugar works too.',
        aliases: ['granulated sugar', 'caster sugar', 'sugar'],
      },
      {
        id: 'mascarpone',
        label: 'Mascarpone',
        amount: '500 g',
        detail: 'Use it cold and beat only until smooth. Overbeating can split it.',
        aliases: ['mascarpone', 'mascarpone cheese', 'cheese'],
      },
      {
        id: 'cream',
        label: 'Heavy cream',
        amount: '240 ml',
        detail: 'Whip to soft peaks, then fold into the mascarpone.',
        aliases: ['heavy cream', 'whipping cream', 'double cream', 'cream'],
      },
      {
        id: 'espresso',
        label: 'Espresso',
        amount: '300 ml',
        detail: 'Brew it strong and cool it before dipping. Hot coffee turns the biscuits to mush.',
        aliases: ['espresso', 'coffee', 'strong coffee'],
      },
      {
        id: 'liqueur',
        label: 'Coffee liqueur',
        amount: '2 tbsp',
        detail: 'Optional. Marsala or dark rum can stand in for the liqueur.',
        aliases: ['coffee liqueur', 'liqueur', 'marsala', 'rum', 'kahlua'],
      },
      {
        id: 'ladyfingers',
        label: 'Ladyfingers',
        amount: '24',
        detail: 'Savoiardi, the dry Italian kind. Dip for about one second per side.',
        aliases: ['ladyfingers', 'lady fingers', 'savoiardi', 'biscuits', 'cookies'],
      },
      {
        id: 'cocoa',
        label: 'Cocoa powder',
        amount: '2 tbsp',
        detail: 'Unsweetened. Dust the top just before serving so it stays dark.',
        aliases: ['cocoa powder', 'cocoa', 'unsweetened cocoa'],
      },
      {
        id: 'chocolate',
        label: 'Dark chocolate',
        amount: '40 g',
        detail: 'Shave it over the cocoa. A 70% bar has the right snap.',
        aliases: ['dark chocolate', 'chocolate', 'chocolate shavings'],
      },
      {
        id: 'salt',
        label: 'Fine salt',
        amount: '1 pinch',
        detail: 'A pinch in the cream keeps the sugar from tasting flat.',
        aliases: ['salt', 'pinch of salt', 'fine salt'],
      },
    ],
    steps: [
      {
        id: 'brew',
        title: 'Brew the espresso and cool it',
        detail:
          'Pull 300 ml of strong espresso. Stir in the liqueur if you are using it, then let the coffee cool to room temperature.',
        timerSec: 600,
        timerLabel: 'Cool espresso',
      },
      {
        id: 'yolks',
        title: 'Whisk yolks and sugar',
        detail:
          'Beat 4 yolks with 100 g sugar and a pinch of salt until the mixture is thick, pale, and falls in a ribbon.',
        timerSec: 180,
        timerLabel: 'Whisk yolks',
      },
      {
        id: 'mascarpone',
        title: 'Beat in the mascarpone',
        detail:
          'Add 500 g cold mascarpone and beat on low just until the bowl looks smooth and glossy. Stop before it loosens.',
      },
      {
        id: 'cream',
        title: 'Fold in whipped cream',
        detail:
          'Whip 240 ml cream to soft peaks. Fold it through the mascarpone in two additions so the cream stays airy.',
        timerSec: 120,
        timerLabel: 'Whip cream',
      },
      {
        id: 'layer-one',
        title: 'Dip and lay the first layer',
        detail:
          'Dip each ladyfinger for about one second per side. Cover the bottom of the dish, then spread on half the cream.',
      },
      {
        id: 'layer-two',
        title: 'Repeat the second layer',
        detail:
          'Dip the remaining ladyfingers, add the second layer, and spread the rest of the cream. Smooth the top to a clean edge.',
      },
      {
        id: 'chill',
        title: 'Dust, cover, and chill',
        detail:
          'Shave the chocolate over the top and dust with 2 tbsp cocoa. Cover and chill until the layers set.',
        timerSec: 14400,
        timerLabel: 'Chill tiramisu',
      },
    ],
    tutorial: {
      title: 'Layering tutorial',
      frames: [
        {
          title: 'Cool the coffee',
          caption: 'Hot espresso collapses the biscuits. Wait until it is just warm.',
        },
        {
          title: 'Ribbon the yolks',
          caption: 'Pale and thick is the cue. The whisk should leave a trail.',
        },
        {
          title: 'One-second dip',
          caption: 'In and out. The center of the biscuit stays dry.',
        },
        {
          title: 'Clean the edge',
          caption: 'A flat top makes the cocoa look even from across the counter.',
        },
      ],
    },
    prompts: ['How much sugar?', 'How much mascarpone?', 'Next step', 'Start step timer'],
  },
  workshop: {
    id: 'workshop',
    name: 'Workshop',
    kicker: 'Bench assembly',
    title: 'Limit-switch harness',
    summary:
      'Solder a 5 V limit-switch harness and torque the spindle clamp. Point to scroll, and make a fist to change steps.',
    safety: 'Iron at rest lives in the stand. Confirm the spindle supply is dead before you touch the clamp.',
    listLabel: 'Specs',
    diagramTitle: 'Wiring schematic',
    diagramCaption: 'Rev A shop print. Zoom in to read net names, wire colors, and the title block.',
    items: [
      {
        id: 'torque',
        label: 'Spindle clamp',
        amount: '4.0 N·m',
        detail: 'Primary torque. Tighten the clamp in two passes, then recheck after the spindle has warmed.',
        aliases: ['torque spec', 'torque', 'clamp torque', 'spindle torque', 'spindle clamp'],
        primary: true,
      },
      {
        id: 'm3',
        label: 'M3 bracket screws',
        amount: '1.1 N·m',
        detail: 'Limit-switch ears are plastic. Stop at 1.1 newton meters so the ears do not crack.',
        aliases: ['m3 torque', 'm3', 'bracket screw', 'bracket screws', 'switch screws'],
      },
      {
        id: 'm4',
        label: 'M4 rail bolts',
        amount: '2.5 N·m',
        detail: 'Rail mounting bolts. Use a thread locker only if the print calls it out on your machine.',
        aliases: ['m4 torque', 'm4', 'rail bolts', 'rail bolt'],
      },
      {
        id: 'iron',
        label: 'Soldering iron',
        amount: '350 °C',
        detail: '63/37 rosin-core, 0.6 mm. A 1.6 mm chisel tip wets the switch lugs evenly.',
        aliases: ['solder temp', 'soldering temperature', 'iron temperature', 'temperature', 'solder', 'tip'],
      },
      {
        id: 'resistor',
        label: 'Pull-up resistor',
        amount: '10 kΩ',
        detail: '1/4 W, from the normally-open lug to +5 V so the input sits high when the switch is open.',
        aliases: ['pull-up', 'pull up', 'resistor', '10k', '10 k'],
      },
      {
        id: 'logic',
        label: 'Logic supply',
        amount: '5 V',
        detail: 'Signal rail only. Do not land the 24 V spindle line on the controller header.',
        aliases: ['logic voltage', 'logic supply', 'supply voltage', 'voltage', '5v', '5 v'],
      },
      {
        id: 'spindle-v',
        label: 'Spindle interlock',
        amount: '24 V',
        detail: 'Interlock coil voltage. The contact opens the spindle enable when a limit switch trips.',
        aliases: ['spindle voltage', 'interlock', '24v', '24 v', 'coil'],
      },
      {
        id: 'wire',
        label: 'Signal wire',
        amount: '22 AWG',
        detail: 'Silicone jacket. Yellow is normally open, black is common, white NC stays parked.',
        aliases: ['wire gauge', 'wire', 'awg', '22 awg', 'yellow wire'],
      },
    ],
    steps: [
      {
        id: 'set-iron',
        title: 'Set the iron and tin the tip',
        detail:
          'Set 350 °C. Wait for the ready light, wipe the tip, and tin it with a short feed of 0.6 mm solder.',
        timerSec: 90,
        timerLabel: 'Iron warm-up',
      },
      {
        id: 'tin-lugs',
        title: 'Tin the switch lugs and pads',
        detail:
          'Tin both limit-switch lugs and the connector pads. Heat the pad, then feed solder to the pad, not the iron.',
      },
      {
        id: 'signal',
        title: 'Solder NO and common',
        detail:
          'Yellow to the normally-open lug, black to common. Cap the white NC lead so it cannot wander into the joint.',
      },
      {
        id: 'pullup',
        title: 'Add the 10 kΩ pull-up',
        detail:
          'Solder the 10 kΩ resistor from the NO node to the +5 V pin. Keep the leads short and the body off the header.',
      },
      {
        id: 'brackets',
        title: 'Torque the switch brackets',
        detail:
          'Seat both switches square to the rail, then torque the M3 bracket screws to 1.1 N·m. Recheck the lever click.',
        timerSec: 60,
        timerLabel: 'Bracket check',
      },
      {
        id: 'clamp',
        title: 'Torque the spindle clamp',
        detail:
          'With the spindle supply confirmed dead, tighten the clamp to 4.0 N·m in two passes. This is the primary torque spec.',
      },
      {
        id: 'check',
        title: 'Continuity and interlock check',
        detail:
          'Meter NO to the signal pin. Trip each switch and confirm the 24 V interlock contact opens the spindle enable.',
        timerSec: 120,
        timerLabel: 'Recheck after warm-up',
      },
    ],
    tutorial: {
      title: 'Solder-joint tutorial',
      frames: [
        {
          title: 'Clean and tin',
          caption: 'A bright, thin coat on the tip. Dull solder gets replaced, not piled on.',
        },
        {
          title: 'Heat the pad',
          caption: 'The pad and the lead reach temperature together. Count about two seconds.',
        },
        {
          title: 'Feed the joint',
          caption: 'Solder flows onto the pad. Pull the iron out along the lead.',
        },
        {
          title: 'Inspect',
          caption: 'A good joint is shiny and concave. A ball on the surface needs a reflow.',
        },
      ],
    },
    prompts: ["What's the torque spec?", "What's the resistor?", 'Next step', 'Set a timer for 5 minutes'],
  },
}

export function getWorkspace(id) {
  return workspaces[id] ?? workspaces.kitchen
}
