// Fig Pro Audio assistant: a plugin finder plus answers to common questions,
// on every page, in the browser, with no server.
// Prices and versions here must match the product pages. Update both together.
(function () {
  var script = document.currentScript || document.querySelector('script[src$="chat.js"]');
  var BASE = new URL(".", script ? script.src : location.href).href; // site root
  function url(p) { return new URL(p, BASE).href; }

  var EMAIL = "support@figproaudio.com";
  var STORE = "https://aldana-consulting-llc.moonbase.sh";
  var mail = '<a href="mailto:' + EMAIL + '">' + EMAIL + "</a>";

  // ---------- Products ----------
  var P = {
    figamp: {
      name: "FigAMP", role: "Guitar amp", page: "./", img: "img/figamp-3.5.4.jpg",
      price: 49, msrp: 99, mac: true, win: true,
      line: "FigAMP 3.5.4 lets you loop your rhythm, change amps for the lead and set each level separately. Black Panel includes spring reverb, adjustable tremolo and an FET boost. It has eight amps, A1 & A2 .nam capture playback (with A2 Full/Lite switching on a boutique tube .NAM head), Dual-Amp stereo, 20 dual-blend cabinets, 103 presets, Overdrive, Wah, four reverbs, Practice Studio, Transpose and MIDI Learn.",
      install: { mac: "run the installer, FigAMP-3.5.4-Mac.pkg. It's signed and notarized, asks for your Mac password and puts the Audio Unit, VST3 and standalone app in the right places.",
        win: "run FigAMP-3.5.4-Windows-Setup.exe. The Windows installer is unsigned, so SmartScreen may show a warning. It installs the VST3 into C:\\Program Files\\Common Files\\VST3 and the standalone app into Program Files, with a Start menu entry and an uninstaller. No extra Microsoft runtime is needed." },
      activate: "click Buy / Activate at the bottom of FigAMP",
      formats: "Mac: macOS 11 or later, Apple Silicon or Intel, Audio Unit, VST3 and standalone. Windows: 10 or 11, 64-bit, VST3 and standalone."
    },
    figguteq: {
      name: "FigGutEQ", role: "Free guitar EQ", page: "figguteq.html", img: "img/figguteq-1.3.2.png",
      price: 0, mac: true, win: true,
      line: "Eight guitar bands, 18 presets, Pick Attack and Tuning Lock. The resizable Precision analyzer shows the input and output, with HOLD to freeze the spectrum. Free, no time limit.",
      install: { mac: "run the FigGutEQ Mac installer (.pkg). It's signed and notarized, asks for your Mac password and installs the Audio Unit, VST3 and standalone app.",
        win: "run the unsigned FigGutEQ Windows installer. It installs FigGutEQ.vst3 into C:\\Program Files\\Common Files\\VST3 and the standalone app, with an uninstaller." },
      activate: "choose ACTIVATE FREE in FigGutEQ and sign in. If you see “Purchase,” claim the $0 license with the same email, then choose ACTIVATE FREE again",
      formats: "Mac: macOS 11 or later, Apple Silicon or Intel, Audio Unit, VST3 and standalone. Windows: 10 or 11, 64-bit, VST3 and standalone."
    },
    figstrip: {
      name: "FigSTRIP", role: "Channel strip", page: "figstrip.html", img: "img/figstrip-channel-1.3.2.png", tall: true,
      price: 39, mac: true, win: true,
      line: "FigSTRIP 1.3.2 combines six sections in any order with a Bus compressor, 100 presets, linear-phase Bass Mono and a final limiter. Try every feature free for 14 days.",
      install: { mac: "quit your DAW and the standalone app, then run FigSTRIP-1.3.2-Mac.pkg. This signed and notarized installer updates the Audio Unit, VST3 and standalone app together.",
        win: "close your DAW and the standalone app, then run FigSTRIP-1.3.2-Windows-Setup.exe. The installer is unsigned, so Windows may display a warning. It installs FigSTRIP.vst3 into C:\\Program Files\\Common Files\\VST3 and the standalone app, with an uninstaller." },
      activate: "open the FigSTRIP gear menu to activate your license",
      formats: "Mac: macOS 11 or later, Apple Silicon or Intel, Audio Unit, VST3 and standalone. Windows: 10 or 11, 64-bit, VST3 and standalone."
    },
    figtecheq: {
      name: "FigTECH EQ", role: "Tube program EQ", page: "figtecheq.html", img: "img/figtecheq-1.3.2.png",
      price: 49, mac: true, win: true,
      line: "FigTECH EQ 1.3.2 pairs two tube program EQs with three mid bands, high-pass and low-pass filters, level matching and 150 presets. Choose Link, Dual or Mid-Side.",
      install: { mac: "run FigTECH-EQ-1.3.2-Mac.pkg. It's signed and notarized. Its Customize page lists the Audio Unit, VST3 and CLAP plugins and the standalone app, all ticked, so untick any you don't want.",
        win: "run FigTECH-EQ-1.3.2-Windows-Setup.exe. The Windows installer is unsigned, so Windows may display a warning. It installs the VST3 and CLAP plugins and the standalone app, each optional, with an uninstaller." },
      activate: "click TRIAL in the top bar of FigTECH EQ, or use the gear menu",
      formats: "Mac: macOS 12 or later, Apple Silicon or Intel, Audio Unit, VST3, CLAP and standalone. Windows: 10 or 11, 64-bit, VST3, CLAP and standalone."
    },
    figonseteq: {
      name: "FigOnset EQ", role: "Attack and Body EQ", page: "figonseteq.html", img: "img/figonseteq-rust-piston-1.4.6.png",
      price: 49, offer: "split", mac: true, win: true,
      line: "In FigOnset EQ 1.4.6, the Onset Engine gives Attack and Body separate EQ curves. You get eight bands, spectral dynamics and 125 factory presets plus Init. Five track settings come from Rust in the Machine.",
      install: { mac: "open the signed and notarized installer FigOnsetEQ-1.4.6-Mac.pkg. Choose AU or VST3 under Customize.",
        win: "use the FigOnsetEQ-1.4.6-Windows-Setup.exe x64 VST3 installer. It is unsigned and Windows may show a SmartScreen warning." },
      activate: "click TRIAL or choose Activate license in FigOnset EQ settings",
      formats: "AU and VST3 for macOS 12 or later on Apple silicon or Intel. VST3 on Windows x64."
    },
    figmeridian: {
      name: "FigMeridian", role: "Two-layer synthesizer", page: "figmeridian.html", img: "img/figmeridian-tine-heritage-2.1.2.png",
      price: 49, offer: "meridian", mac: true, win: true,
      line: "FigMeridian 2.1.2 opens in Heritage. Closing the editor cancels a pending Labs conversion and keeps your sound. Search for Tine Piano or Vintage Poly in Terra to find the ten keyboard sounds. Play the 16 pads in Pulse Grid, preview 374 sounds in Terra or open Classic to edit both layers. In Terra, choose Return to restore your edits or Keep to use the new sound. Switching views also keeps it.",
      install: { mac: "open the signed and notarized FigMeridian-2.1.2-Mac.pkg installer. Choose AU, VST3 or standalone under Customize.",
        win: "use the FigMeridian-2.1.2-Windows-Setup.exe x64 VST3 and standalone installer. It is unsigned and Windows may show a SmartScreen warning." },
      activate: "click TRIAL or ACTIVATE at the top of FigMeridian",
      formats: "AU, VST3 and standalone for macOS 11 or later on Apple silicon or Intel. VST3 and standalone on Windows x64."
    },
    figecho: {
      name: "FigEcho", role: "Stereo tape echo", page: "figecho.html", img: "img/figecho-2.1.4.png",
      price: 39, mac: true, win: true,
      line: "FigEcho 2.1.4 includes 72 factory presets. Try Memphis Tape Slap for one short repeat or Wide Stereo Ping-Pong for echoes that move left and right. Use Duck to keep your playing clear.",
      install: { mac: "open the signed and notarized FigEcho-2.1.4-Mac.pkg installer. Choose Customize for AU, VST3 or standalone.",
        win: "use FigEcho-2.1.4-Windows-Setup.exe for VST3 and standalone. The installer is unsigned and SmartScreen may show a warning." },
      activate: "click TRIAL or ACTIVATE at the top of FigEcho",
      formats: "AU, VST3 and standalone for macOS 11 or later on Apple silicon or Intel. VST3 and standalone on Windows x64."
    },
    figverb: {
      name: "FigVERB", role: "Free guitar reverb", page: "figverb.html", img: "img/figverb-1.2.1.png",
      price: 0, mac: true, win: true,
      line: "Free guitar reverb with 48 presets across Hall, Plate, Room, Chamber and Ambience. FigVERB 1.2.1 includes the New 20 preset collection and a Shape tab for Stereo In, Width, Early, High Cut and Release.",
      install: { mac: "run the installer, FigVERB-1.2.1-Mac.pkg. It's signed and notarized, asks for your Mac password and installs the Audio Unit and VST3.",
        win: "close your DAW, run FigVERB-1.2.1-Windows-Setup.exe and restart your DAW to scan the VST3. The installer is unsigned and Windows may show a SmartScreen warning." },
      activate: "click ACTIVATE FREE in FigVERB, then sign in with your Fig Pro Audio account or make one for free",
      formats: "Mac: macOS 11 or later, Apple Silicon or Intel, Audio Unit and VST3. Windows: 64-bit VST3."
    }
  };
  var ORDER = ["figamp", "figguteq", "figstrip", "figtecheq", "figonseteq", "figmeridian", "figecho", "figverb"];
  Object.keys(P).forEach(function (id) {
    P[id].id = id;
    P[id].trial = id === "figonseteq" ? "https://figproaudio.com/download/figonseteq/" : STORE + "/download/" + id;
  });

  // ---------- What the visitor is working on ----------
  var INTENTS = {
    synth: { label: "Playing synths", title: "Start with a chord",
      chain: [["figmeridian", "Try Prism Orchard, then hold the same chord on Rivet Waltz. Both are in the Afterhours bank."]],
      guide: ["guides/getting-started-with-figmeridian/", "Get started with FigMeridian"] },
    guitar: { label: "Recording guitar", title: "A full guitar rig: EQ, amp and reverb",
      chain: [["figguteq", "In PRE AMP mode in front of the amp: tighten the low end and shape the pick attack the amp hears."],
              ["figamp", "The amp: pick one of eight, press Classic Tone and play. Cabinet, delay and room are built in."],
              ["figverb", "After the amp: a studio hall, plate or chamber behind your tone. Free."]],
      guide: ["guides/clean-di-guitar-signal/", "Get a clean DI signal first"] },
    bass: { label: "Playing bass", title: "Real amp grit that keeps the low end",
      chain: [["figamp", "Bass Mode lets a low B through every amp, with 4x10 and 1x15 bass cabinets, a Blend knob for your clean DI and a bass preset for every amp."],
              ["figstrip", "Finish the bass track in the mix: compressor, two EQs and tape, with bass presets."]],
      guide: ["guides/record-bass-di-and-amp-at-home/", "Record bass DI and amp at home"] },
    recorded: { label: "Guitar already recorded", title: "Fix and place a guitar that's already recorded",
      chain: [["figguteq", "In POST AMP mode: tame fizz, cut mud and sit the guitar in the mix in a couple of clicks."],
              ["figverb", "Put the guitar in a real space without washing out the mix. Free."]],
      guide: ["guides/amp-sim-tone-for-the-mix/", "Make an amp sim tone sit in the mix"] },
    mixing: { label: "Mixing every track", title: "A recording chain on every track",
      chain: [["figstrip", "Mix vocals, drums, bass, guitar and keys with a preamp, filters, compressor and gate, two EQs and tape. Pick from 100 presets."],
              ["figonseteq", "Treat Attack and Body separately on drums, bass and vocals."],
              ["figtecheq", "Broad, musical tube EQ moves on kick, bass, vocals and buses, including the low boost and cut trick."]],
      guide: ["guides/getting-started-with-figstrip/", "Getting started with FigSTRIP"] },
    master: { label: "Mix bus and mastering", title: "Glue and polish on the mix bus",
      chain: [["figstrip", "Flip to Bus mode for a glue compressor built for mix buses, drum buses and stems, with Mix for parallel compression."],
              ["figtecheq", "Mid-Side mode: add weight to the center and air to the edges, then decode back to left and right."]],
      guide: ["guides/getting-started-with-figtecheq/", "Getting started with FigTECH EQ"] },
    free: { label: "Something free", title: "Free, with no time limit",
      chain: [["figguteq", "Free guitar EQ for Mac and Windows."], ["figverb", "A big studio reverb made for guitar. No trial and no time limit, activated with a free account."]] }
  };
  var INTENT_ORDER = ["guitar", "synth", "bass", "recorded", "mixing", "master", "free"];

  function trialInfo(p) {
    return p.id === "figamp"
      ? "The 14-day trial starts when you open the FigAMP editor or your host prepares it to play audio. No sign-in required."
      : "The 14-day trial starts on first load, which can include a DAW scan. No sign-in required.";
  }

  // ---------- Questions and answers ----------
  // answer(p, plat) gets the product in context and "mac", "win" or "" when unknown.
  var FAQ = [
    { id: "install", label: "How do I install it?", perProduct: true,
      keys: ["install", "installer", "pkg", "setup", "where do i put", "copy", "component", "vst3 folder", "program files"],
      answer: function (p, plat) {
        var s = "";
        if (plat !== "win") s += "On a Mac, " + p.install.mac + "\n";
        if (plat !== "mac") s += "On Windows, " + p.install.win + "\n";
        return s + "Restart your DAW, rescan if needed and load " + p.name + " on a track. " +
          (p.price ? trialInfo(p) : "To get started, " + p.activate + ".");
      }, also: ["activate", "daw"] },
    { id: "smartscreen", label: "Installer warning",
      keys: ["smartscreen", "protected your pc", "windows protected", "run anyway", "unknown publisher", "blocked", "warning", "unsigned", "cannot be opened", "can't be opened", "damaged", "unidentified developer", "gatekeeper", "apple could not verify", "malware"],
      answer: function (p, plat) {
        var mac = "Our Mac installers are signed and notarized. ";
        var win = "All eight current Windows installers are unsigned. ";
        return (plat === "mac" ? mac : plat === "win" ? win : mac + win) +
          "If your computer blocks an installer or you’re unsure about a warning, stop and email " + mail + " with your operating system, the filename and the exact message. Leave your security settings in place.";
      } },
    { id: "free-account", label: "Do I need an account for the free plugins?",
      keys: ["account for the free", "account to activate the free", "activate the free", "free plugin account", "account for figguteq", "account for figverb"],
      answer: function () { return "Yes. In FigGutEQ or FigVERB, choose ACTIVATE FREE and sign in with a free account. There’s no purchase or time limit. <a href=\"" + url("support.html#free-activation") + "\">Find a missing free license</a>."; } },
    { id: "missing-license", label: "No available licenses",
      keys: ["no available license", "missing license", "purchase for a free plugin", "purchase for figverb", "purchase for figguteq"],
      answer: function () { return "For FigVERB or FigGutEQ, <a href=\"" + url("support.html#free-activation") + "\">claim the free license</a> with the same email, check the total is $0 and click ACTIVATE FREE again. For a paid plugin, <a href=\"" + url("support.html#trial-ended") + "\">sign in with your purchase email</a> and contact support before paying again."; } },
    { id: "activate", label: "Activate my license", perProduct: true,
      keys: ["activate", "activation", "license", "serial", "key", "unlock", "register", "sign in", "login", "log in", "account"],
      answer: function (p) {
        if (!p.price) return "To get started, " + p.activate + ". There’s no charge or time limit. " + (p.id === "figverb" ? "Your FigVERB license covers one computer." : "Your FigGutEQ license covers 2 computers.");
        return trialInfo(p) + " After purchase, " + p.activate + ". Sign in with the account you used to buy. You can also activate offline with a machine file from your account page.";
      } },
    { id: "scan-trial", label: "Can a DAW scan start a trial?",
      keys: ["scan start", "start the trial", "start my trial", "trial start", "scan trigger", "trial during a scan"],
      answer: function () { return "A DAW scan can start the 14-day trial by loading FigSTRIP, FigTECH EQ, FigOnset EQ, FigMeridian or FigEcho. FigAMP 3.5.4 starts when you open its editor or the host prepares it for audio. <a href=\"" + url("support.html#trials") + "\">Check your trial</a>."; } },
    { id: "trial-ended", label: "My trial ended or I already paid",
      keys: ["trial ended", "trial expired", "trial ends", "trial expires", "after the trial", "already paid", "already bought", "paid but", "every 45 seconds", "goes silent", "stopped processing"],
      answer: function () { return "Already paid? Choose Activate inside the plugin and sign in with the email used at checkout. You keep your settings. FigAMP, FigSTRIP, FigOnset EQ and FigEcho pass audio through unprocessed after the trial. FigTECH EQ drops out for two seconds every 45 seconds. FigMeridian goes silent until activation. <a href=\"" + url("support.html#trial-ended") + "\">Find your activation button</a>. FigGutEQ and FigVERB have <a href=\"" + url("support.html#free-activation") + "\">free activation</a> and never expire."; } },
    { id: "trial", label: "Free trials",
      keys: ["trial", "demo", "try", "14 day", "days left", "evaluate"],
      answer: function () { return "FigAMP, FigSTRIP, FigTECH EQ, FigOnset EQ, FigMeridian and FigEcho each offer a full 14-day trial. FigAMP 3.5.4 starts the trial when you first open its editor or your host prepares it to play audio. Other trials can start when a DAW scans the plugin. Look for TRIAL and the days left. No sign-in or purchase required. <a href=\"" + url("support.html#trials") + "\">Trial help</a>\nAfter 14 days, FigAMP, FigSTRIP, FigOnset EQ and FigEcho pass audio through unprocessed and FigTECH EQ drops out for two seconds every 45 seconds. FigMeridian goes silent until activation. Your settings are kept.\nFor FigGutEQ and FigVERB, click ACTIVATE FREE and sign in or create a free account. There’s no time limit."; },
      cards: function (p) { return pageProduct || state.product ? [] : ["figamp", "figstrip", "figtecheq", "figonseteq", "figmeridian", "figecho"]; } },
    { id: "meridian-updates", label: "FigMeridian updates",
      keys: ["figmeridian update", "meridian upgrades", "meridian updates", "meridian 1 x", "meridian 2 0", "meridian 2 x", "meridian purchase include", "include version 1 0", "meridian 0 4 purchase"],
      answer: function () { return "Existing FigMeridian licenses work with 2.1.2. Updates within the major version you bought are included at no cost. The original FigMeridian offer also includes version 1.0 and all 1.x updates at no extra charge."; } },
    { id: "price", label: "Prices",
      keys: ["price", "cost", "how much", "buy", "purchase", "sale", "discount", "pay", "checkout", "cheap", "\\$"],
      answer: function () { return "Every paid plugin is a one-time purchase, not a subscription:\n" + ORDER.map(function (id) { var p = P[id]; return "• " + p.name + ": " + priceText(p); }).join("\n") +
        (window.FigStore.onSale() ? "\nThe January discounts on FigTECH EQ, FigOnset EQ, FigMeridian, FigSTRIP and FigEcho end " + window.FigStore.deadline("sale") + "." : "") +
        (ORDER.some(function (id) { return hasOffer(P[id]); }) ? "\nFor the customer price, sign in at checkout with your purchase email. Free downloads alone don’t qualify." : "") +
        "\nMoonbase takes the payment as our reseller, and every paid plugin has a 14-day trial first."; } },
    { id: "free", label: "Is anything free?",
      keys: ["free", "no cost", "freebie", "gratis"],
      answer: function () { return "Yes, two of them, with no trial and no time limit: FigGutEQ, the guitar-only EQ, and FigVERB, a studio reverb made for guitar. Click ACTIVATE FREE inside either one and sign in with a free account."; },
      cards: function () { return ["figguteq", "figverb"]; } },
    { id: "mic", label: "App doesn't hear my guitar",
      keys: ["no sound", "no input", "silence", "silent", "doesn't hear", "can't hear", "microphone", "mic access", "input", "interface", "apollo", "focusrite", "audio settings"],
      answer: function () { return "In a standalone app:\n1. On a Mac, allow microphone access: System Settings › Privacy & Security › Microphone, switch the app on, then reopen it.\n2. In the app's audio settings, pick your audio interface and the input your guitar is plugged into.\nIn a DAW, set the track's input to your guitar's input and arm or monitor the track."; } },
    { id: "daw", label: "My DAW doesn't show it",
      keys: ["daw", "not showing", "doesn't show", "can't find", "missing", "rescan", "scan", "luna", "logic", "ableton", "reaper", "cubase", "studio one", "fl studio", "garageband", "pro tools", "aax"],
      answer: function () { return "Look under Fig Pro Audio. Restart your DAW after installing and run its plugin rescan. On a Mac, LUNA, Logic and GarageBand use the Audio Unit version, and most other DAWs use VST3 (FigTECH EQ also comes as CLAP). Pro Tools needs AAX, which our plugins don't support yet."; } },
    { id: "system", label: "System requirements", perProduct: true,
      keys: ["requirement", "system", "compatible", "apple silicon", "m1", "m2", "m3", "m4", "intel", "windows 10", "windows 11", "linux", "ipad", "ios", "format", "clap", "standalone", "macos"],
      answer: function (p) { return p.name + ". " + p.formats + "\nThere's no Linux, iPad or AAX version of any Fig Pro Audio plugin yet."; } },
    { id: "computers", label: "How many computers?",
      keys: ["how many computers", "two computers", "second computer", "laptop", "another computer", "new computer", "move", "transfer", "deactivate", "mac and windows", "both"],
      answer: function () { return "Each paid license covers 2 of your own computers at a time, Mac or Windows. The free FigGutEQ license covers 2 computers and the free FigVERB license covers one. Release an online activation in your Moonbase account. For help with offline activations, email " + mail + "."; } },
    { id: "refund", label: "Refunds",
      keys: ["refund", "money back", "return", "cancel"],
      answer: function () { return "We don't give refunds unless the law or the seller's terms require it. Every paid plugin has a free 14-day trial, so please try it first. If something you bought won't install, activate or run on a supported system, email " + mail + " and we'll help. Your legal rights still apply. <a href=\"" + url("terms.html#refunds") + "\">Read the full refund terms</a>."; } },
    { id: "onset-engine", label: "What do Attack and Body do?",
      keys: ["onset engine", "attack and body", "solo attack", "solo body", "split engine", "transient and tonal"],
      answer: function () { return 'In FigOnset EQ, the gold Attack curve shapes the first hit and the blue Body curve shapes the sound that rings out. In the Onset Engine, try Solo Attack and Solo Body one at a time. <a href="' + url("/figonseteq.html#listen") + '">Hear the difference on guitar</a>.'; } },
    { id: "meridian-keyboards", label: "Find the electric piano and vintage synths",
      keys: ["electric piano", "tine piano", "stage 73", "vintage poly", "amber brass", "dusk strings", "keyboard presets"],
      answer: function () { return 'In FigMeridian, open Terra and search Library for Tine Piano. Select Stage 73 for a warm electric piano, then choose Keep. Search for Vintage Poly for the synth sounds. <a href="' + url("/figmeridian.html#keyboards") + '">Hear Stage 73, Amber Brass and Dusk Strings</a>.'; } },
    { id: "rust-in-the-machine", label: "Find the Rust in the Machine presets",
      keys: ["rust in the machine", "rust machine", "song presets", "rust presets", "full bore", "wire rhythm", "pulse kick", "rust piston"],
      answer: function () {
        return 'All 12 Rust in the Machine presets are built in.<br><a href="' + url("/#rust-in-the-machine") + '">FigAMP 3.5.4</a> · Choose the song in the drawer for Rust Machine Rhythm, Bends and Original.<br><a href="' + url("/figmeridian.html#rust-in-the-machine") + '">FigMeridian 2.1.2</a> · Search for the song in Terra for Rust Machine Bass, Brass, Stack and Kiln.<br><a href="' + url("/figonseteq.html#rust-in-the-machine") + '">FigOnset EQ 1.4.6</a> · Open Factory → Rust in the Machine for Pulse Kick, Bass, Rust Piston, Wire Rhythm and Main Output. Lower your monitors before using Match song levels.';
      } },
    { id: "short-stops", label: "Get the Steel 50 Short Stops preset",
      keys: ["short stops", "short-stops", "steel 50 preset", "steel 50 settings", "download the steel 50", "import the steel 50", "dry guitar file"],
      answer: function () { return "In FigAMP, click the preset name, choose Import and open Short-Stops.figamp. This preset is for the 12-second comparison. Add FigVERB on Crunch Room for the second take. <a href=\"" + url("/guides/getting-started-with-figamp/#short-stops") + "\">Hear it and get the preset and dry guitar</a>."; } },
    { id: "tape-preset", label: "Find Tape Into Glue",
      keys: ["tape into glue", "drum loop", "dry drums", "80 bpm", "drum preset"],
      answer: function () { return "In FigSTRIP open PRESETS, choose ALL MODES and search for Tape Into Glue. Press Return to load the Bus preset. We edited the tape and compressor for the blind test. <a href=\"" + url("/guides/tape-before-or-after-compression/#settings") + "\">Download the dry drum loop and get the settings</a>."; } },
    { id: "horizon-midi", label: "Play the Horizon chords",
      keys: ["horizon midi", "horizon chords", "horizon demo", "horizon file", "what chords are in the figmeridian", "meridian midi", "four-bar midi"],
      answer: function () { return "Play Cm7, A♭maj7, B♭add9 and Gm for a bar each at 120 BPM. In FigMeridian, open Browse / Save → Horizon in Heritage view and try Arp Copper Coil and Arp Starlight. <a href=\"" + url("/guides/getting-started-with-figmeridian/#horizon-chords") + "\">Get the four-bar MIDI and find both sounds</a>."; } },
    { id: "presets", label: "Save my own presets",
      keys: ["preset", "presets", "save", "my presets", "delete preset", "presets folder", "favorite", "favourite", "my sound"],
      answer: function (p) {
        if (p.id === "figamp") return "Click the preset name in FigAMP to browse 103 factory presets. Select Rust in the Machine for Rhythm, Bends and Original. Star a sound to add it to Favs. Choose Save to name your own sound and find it under Mine. Use Export and Import to share .figamp files. Presets live in Library › Audio › Presets › Fig Audio › FigAMP on a Mac and %APPDATA%\\Fig Audio\\FigAMP\\Presets on Windows.";
        if (p.id === "figtecheq") return "Open PRESETS to search 150 sounds in 13 categories. Quick Fixes includes 30 starting points like Vocal Mud and Guitar Cab Fizz. Click to audition, press Enter to load and close, then use SAVE for your own settings. FOLDER shows your saved presets on disk.";
        if (p.id === "figmeridian") return "In Terra, open Library to search all 374 presets. Some DAW menus show only the original 260. Try Tine Piano, Vintage Poly or Rust in the Machine. Choose Keep to load a sound or Return to restore your edits. In Heritage, open Browse / Save to save your own settings.";
        if (p.id === "figonseteq") return "Click the preset name to browse 125 factory presets in 13 categories, plus Init. Choose Factory → Rust in the Machine for the five song presets. Click SAVE to name your own setting.";
        if (p.id === "figecho") return 'Click the preset name to search 72 factory presets. Try Memphis Tape Slap or Wide Stereo Ping-Pong. MIX LOCK keeps your blend while you browse. Click SAVE to keep your setting. <a href="' + url("/guides/getting-started-with-figecho/") + '">Get started with FigEcho</a>.';
        if (p.id === "figverb") return "Open PRESETS to browse 48 sounds. Choose NEW 20 for the latest additions or search by sound or technique. MIX LOCK holds your blend as you browse. Click SAVE to name your own sound or FOLDER to find it on disk.";
        return "Every Fig Pro Audio plugin lets you save your own presets from its preset menu, next to the factory ones. FigAMP has 103 factory presets, FigGutEQ 18, FigSTRIP 100, FigTECH EQ 150, FigOnset EQ 125 plus Init, FigMeridian 374, FigEcho 72 and FigVERB 48."; } },
    { id: "latency", label: "Latency for tracking",
      keys: ["latency", "delay when", "lag", "tracking", "real time", "realtime", "zero latency"],
      answer: function () { return "FigVERB adds no latency, and neither does FigGutEQ at 1x (its optional 2x and 4x oversampling adds under a tenth of a millisecond). For FigSTRIP tracking, choose Zero Latency in the gear menu. At 2x or 4x, active stereo Bass Mono adds about 14 ms and LIMIT adds a short lookahead. Check the total in the gear menu. FigTECH EQ lets you turn oversampling off while you play and keep it on for offline bounces. FigOnset EQ has a lower-latency Live mode for tracking."; } },
    { id: "figamp-tuner", label: "Tune my guitar or bass",
      keys: ["tuner", "tune silently", "tune my guitar", "tune my bass"],
      answer: function () { return "In FigAMP 3.5.4, open Tuner and play one string at a time. Mute lets you tune silently. Close the tuner to hear the amp again."; } },
    { id: "figamp-compare", label: "Compare two FigAMP sounds",
      keys: ["a/b", "compare tones", "compare sounds", "compare presets"],
      answer: function () { return "In FigAMP, start on A. Click A→B to copy the sound, select B and try a change. Switch between A and B to compare. The arrow overwrites the other slot."; } },
    { id: "eq-compare", label: "Which Fig EQ should I use?",
      keys: ["which eq", "which fig eq", "compare eq", "compare the eq", "compare fig eq"],
      answer: function () { return "Use FigGutEQ to shape guitar tone, FigOnset EQ to shape Attack and Body separately, or FigTECH EQ to work on the center and sides of a stereo mix. <a href=\"" + url("/guides/#compare-eqs") + "\">Compare the three EQs</a>."; } },
    { id: "palm-mutes", label: "Where do I cut muddy palm mutes?",
      keys: ["palm mute", "palm-mute", "palm muting", "muddy guitar"],
      answer: function () { return "Try a small Bottom cut near 100 Hz in FigGutEQ before the amp. If the guitar loses weight, ease off. <a href=\"" + url("/guides/guitar-eq-frequency-chart/#palm-mutes") + "\">Hear what the Tight Low End preset changes</a>."; },
      cards: function () { return ["figguteq"]; } },
    { id: "tape-echo", label: "How do I hear the echo between chords?",
      keys: ["slapback", "memphis tape slap", "dark velvet repeats", "ping-pong", "ping pong", "delay pedal", "echo between", "echo on guitar", "tape delay", "delay plugin"],
      answer: function () { return 'Try Memphis Tape Slap for a quick repeat or Wide Stereo Ping-Pong for a synced echo. Raise Duck to turn the repeats down while you play. <a href="' + url("/figecho.html#listen") + '">Compare three FigEcho presets</a>.'; },
      cards: function () { return ["figecho"]; } },
    { id: "clear-reverb", label: "How do I keep reverb clear between fast notes?",
      keys: ["clear reverb", "fast notes", "pre-delay", "predelay", "pre delay", "reverb clear", "muddy reverb"],
      answer: function () { return "Try a 20 ms pre-delay, then raise Duck if the tail masks the next pick. The Clean Chamber preset starts at 18 ms. <a href=\"" + url("/guides/guitar-reverb-without-mud/#pre-delay") + "\">Compare three settings in FigVERB</a>."; },
      cards: function () { return ["figverb"]; } },
    { id: "figamp-nam", label: "Can I use A1 and A2 .nam captures with cabinets in FigAMP?",
      keys: ["nam", ".nam", "a2", "a2 nam", "slimmable", "neural", "capture", "wavenet", "lstm", "convnet"],
      answer: function () { return "In FigAMP 3.5.4, click .NAM and choose Load .NAM… to play A1 or A2 captures. Turn CAB on for an amp-only capture. Leave it off when the capture already includes the cabinet. FigAMP plays captures and does not train new ones. <a href=\"" + url("/guides/getting-started-with-figamp/#nam-routing") + "\">Choose the right CAB setting</a>."; },
      cards: function () { return ["figamp"]; } },
    { id: "tape-order", label: "Should tape go before or after compression on drums?",
      keys: ["tape go before", "tape go after", "tape before", "tape or compression", "tape after", "tape first", "compression first", "compressor first", "tape order"],
      answer: function () { return "Try both orders at the same average level. On our drum loop, tape first peaked about 3.9 dB higher. Leave headroom and compare both with bypass. <a href=\"" + url("/guides/tape-before-or-after-compression/") + "\">Take the FigSTRIP blind test</a>."; },
      cards: function () { return ["figstrip"]; } },
    { id: "bright-pick", label: "Can I brighten the pick without brightening the chord?",
      keys: ["brighten the pick", "pick attack alone", "brightening the chord", "pick without", "electric clean: sparkle"],
      answer: function () { return "Yes. In FigOnset EQ, start flat and boost the gold Attack curve at 3 kHz. The full Sparkle preset also adds treble to Body. <a href=\"" + url("/figonseteq.html#listen") + "\">Hear the separate moves and the full preset</a>."; },
      cards: function () { return ["figonseteq"]; } },
    { id: "side-rumble", label: "How do I clear low rumble on the sides and keep the kick centered?",
      keys: ["side rumble", "low rumble", "rumble on the sides", "kick centered", "kick centred", "stereo rumble"],
      answer: function () { return "In FigTECH EQ, try Side Rumble. It high-passes the sides at 120 Hz and leaves the center filter off. <a href=\"" + url("/figtecheq.html#side-rumble") + "\">Hear the full drum loop and isolated sides</a>."; },
      cards: function () { return ["figtecheq"]; } },
    { id: "horizon-chords", label: "Can the same chords sound industrial and melodic?",
      keys: ["industrial and melodic", "same chords", "arp copper coil", "arp starlight", "horizon presets", "meridian horizon"],
      answer: function () { return "Yes. In FigMeridian, open Browse / Save in Heritage view and select Horizon. Try Arp Copper Coil for a rough pulse and Arp Starlight for bell-like repeats. <a href=\"" + url("/figmeridian.html#horizon") + "\">Hear the same four chords on both presets</a>."; },
      cards: function () { return ["figmeridian"]; } },
    { id: "figamp-practice", label: "Record a loop and play lead",
      keys: ["looper", "loop", "looping", "record a rhythm", "stop recording", "play along", "lead mix", "live guitar", "practice", "rhythm guitar", "guitar is quiet"],
      answer: function () { return 'In FigAMP 3.5.4, open Practice and leave Keep amp on. Press Record, play a bar or two, then press Stop. Play loop repeats the take. Stop &amp; loop starts it immediately. Pick a new amp next to Live guitar and use Lead mix. Click Practice again to exit. Use Stop and Save WAV before quitting to keep the dry guitar.<br><a href="' + url("/guides/getting-started-with-figamp/#practice") + '">See the mixer and try a one-bar loop</a>'; },
      cards: function () { return ["figamp"]; } },
    { id: "figamp-tools", label: "Metronome, backing tracks, Transpose and MIDI",
      keys: ["metronome", "backing track", "transpose", "drop tune", "pitch shift", "midi", "midi learn", "dual amp", "circuit pro"],
      answer: function () { return "Open Practice to tap a tempo, sync the click to your DAW or play a WAV, AIFF, MP3 or FLAC backing track. FigAMP also supports Polyphonic Transpose (±12 semitones), MIDI Learn, Program Change, True Stereo Dual-Amp mode and Circuit Pro."; },
      cards: function () { return ["figamp"]; } },
    { id: "tremolo", label: "Black Panel Vibroverb and FET",
      keys: ["tremolo", "tremolo rate", "black panel tremolo", "vibroverb", "black panel reverb", "fet", "fet boost"],
      answer: function () { return 'Choose Black Panel and press Classic Tone. Turn off Post FX reverb and set the amp’s Reverb to 4.3. Turn on Tremolo with Speed at 4.2 Hz and Intensity at 6.5. Flip FET on for more drive. <a href="' + url("/#new35") + '">Compare the four sounds</a>.'; },
      cards: function () { return ["figamp"]; } },
    { id: "amps", label: "Which amps are in FigAMP?",
      keys: ["which amp", "amps", "amp list", "models", "steel 50", "singer", "brit 45", "chime", "black panel", "hot 20", "liquid", "cali v", "metal", "high gain", "clean amp"],
      answer: function () { return "Eight amps, each with a Classic Tone button: Singer (clean to smooth overdrive), Brit 45 (British crunch), Chime 30 (class-A chime), Black Panel (American clean with Vibroverb and FET), Hot 20 (hot-rodded crunch), Liquid 100 (liquid high-gain lead), Cali V (focused lead with a graphic EQ) and Steel 50 (tight modern high gain). The tube stages respond to your picking, so they bloom when you dig in and clean up when you back off."; },
      cards: function () { return ["figamp"]; } },
    { id: "demos", label: "Hear FigAMP's amps",
      keys: ["hear", "listen", "demo", "audio", "sound like", "sample", "clip", "example"],
      answer: function () { return "On the FigAMP page, scroll to Eight amps, one sweet spot each. Play Cali V to hear the Doubler widen a single guitar in Drop D. Singer, Brit 45, Chime 30 and Black Panel share the clean riff. Hot 20 and Liquid 100 play the same guitar take with the FET input on. Listen for a touch of delay on Hot 20 and the stereo Doubler on Liquid 100. Switching between takes of the same riff keeps your place. The Clean and Tremolo takes on the Black Panel card use the NY 312 console preamp. Scroll down to Black Panel Vibroverb to compare four settings on one riff. Below the amps, select FigChorus on Black Panel to hear the chorus at 0.77 Hz with an 85% mix. Under Black Panel, select Clean for the clean riff or Tremolo for a separate riff with Speed set to 3.2 Hz. The Dry DI clips let you hear the clean and heavy riffs before the amp. The free 14-day trial lets you try them on your own playing."; },
      cards: function () { return ["figamp"]; } },
    { id: "bass", label: "Using FigAMP for bass",
      keys: ["bass", "bass guitar", "bass mode", "blend", "4x10", "1x15", "low end", "low b"],
      answer: function () { return "FigAMP works for bass: turn on Bass Mode (next to Bright) so the deep lows get through, pick the 4x10 or 1x15 bass cabinet, and turn up Blend to mix your clean DI back in under the amp (40 to 60% is a good start). FigAMP lines the two up for you, and every amp has a bass preset."; },
      cards: function () { return ["figamp"]; } },
    { id: "fx", label: "Wah, Overdrive, Fuzz, Phaser, Chorus, Flanger & Reverbs",
      keys: ["fuzz", "overdrive", "boost", "wah", "auto-wah", "spring", "plate", "reverb", "chorus", "figchorus", "flanger", "flange", "phaser", "light phase", "modulation", "wall of sound"],
      answer: function () { return "FigAMP 3.5.4 has a six-pedal board on PRE: Studio Comp (with Opto 2A), Inductor Wah (Expression, Envelope and LFO), Wall Fuzz, 3-mode Overdrive/Boost (Green 808, Gold Drive, Studio Boost + Tight), Phase 4-Stage (with Light Phase) and Console Pre (Brit 73, NY 312, Brit 4K, London A). After the amp and Dual Cab/IR Blender there's a 7-band graphic EQ with live spectrum, plus FigChorus, Flanger, Stereo Shift doubler, Delay and four reverbs (Legacy Hall, Studio Room, Vintage Spring and Studio Plate)."; },
      cards: function () { return ["figamp"]; } },
    { id: "resize", label: "Resize the FigAMP window",
      keys: ["resize", "window size", "bigger", "smaller", "too big", "too small", "scale", "zoom", "size button"],
      answer: function () { return "Press SIZE at the bottom right of FigAMP and pick a size from 60% to 150%, or drag the bottom-right corner of the window. FigAMP remembers the size for next time."; },
      cards: function () { return ["figamp"]; } },
    { id: "ir", label: "Load my own cabinet IR",
      keys: ["ir", "impulse", "cab", "cabinet", "wav", "aiff", "speaker"],
      answer: function () { return "Yes, on FigAMP's CAB page click Load IR A… or Load IR B… to load WAV or AIFF files (up to 30 s) and blend two cabinets or IRs with 0–2 ms phase alignment, phase invert and Low/High Cut filters. Your own IRs play at the same level as the built-in cabinets."; } },
    { id: "busmode", label: "FigSTRIP's Bus mode",
      keys: ["bus mode", "bus compressor", "glue", "channel mode", "drum bus", "mix bus"],
      answer: function () { return "FigSTRIP has one switch for Channel or Bus. Channel is the full strip for a single track. Bus swaps in a glue compressor for mix buses, drum buses, stems and groups. Choose a release from 25 to 1200 ms or use the two-stage Auto release. It has stepped attack, 2, 4 and 10 to 1 ratios, make-up, a sidechain high-pass and Mix for parallel compression. Switching to Bus links the stereo channels and sets up only the sections you haven't touched, as one undo step."; },
      cards: function () { return ["figstrip"]; } },
    { id: "compare", label: "How do the plugins differ?",
      keys: ["difference", "differ", "compare", "versus", " vs ", "which eq", "both eq", "guteq or", "tech eq or", "which one"],
      answer: function () { return "In short:\n• FigAMP is the guitar (and bass) amp.\n• FigGutEQ is an EQ only for guitar, before or after the amp, with zero latency.\n• FigSTRIP is a full channel strip for any track, with a Bus mode.\n• FigTECH EQ is a colourful tube program EQ for buses, mixes and mastering, as well as single tracks.\n• FigOnset EQ shapes Attack and Body with separate EQ curves.\n• FigMeridian is a two-layer synthesizer with 374 presets (including 187 industrial sounds and the 100-preset Horizon expansion).\n• FigEcho is a stereo tape delay with tap tempo, sync and ducking.\n• FigVERB is a free guitar reverb (Mac and Windows).\nTell me what you're working on and I'll show you which to try."; },
      intents: true },
    { id: "human", label: "Talk to a person",
      keys: ["human", "person", "contact", "email", "support", "help me", "agent", "talk", "someone"],
      answer: function () { return "Email " + mail + " with your computer (Mac or Windows), your DAW, which plugin and what's happening, and we'll get back to you."; } }
  ];
  var FINDER_KEYS = ["recommend", "which plugin", "what plugin", "choose", "suggest", "what should i", "what do you have", "what do you sell", "all plugins", "products", "catalog", "where do i start", "start", "beginner", "new here", "mixing", "mix ", "master", "vocal", "drum", "bundle", "what's best", "best for"];

  // ---------- Context ----------
  var path = location.pathname.toLowerCase();
  var pageProduct = null;
  ORDER.forEach(function (id) { if (path.indexOf(id) >= 0) pageProduct = id; });
  if (!pageProduct && /figtech-eq/.test(path)) pageProduct = "figtecheq";
  var isHome = /\/(index\.html)?$/.test(path) && path.split("/").filter(Boolean).length <= 1 && path.indexOf("guides") < 0;
  if (!pageProduct && (isHome || /why\.html$/.test(path))) pageProduct = "figamp";
  var onSupport = /support\.html$/.test(path);

  function guessPlatform() {
    var ua = navigator.userAgent || "";
    if (/iPhone|iPad|iPod|Android|Mobile/i.test(ua)) return ""; // they make music on a computer, ask
    if (/Windows/i.test(ua)) return "win";
    if (/Macintosh|Mac OS X/i.test(ua)) return "mac";
    return "";
  }

  var store = {
    get: function (k, s) { try { return (s ? sessionStorage : localStorage).getItem(k); } catch (e) { return null; } },
    set: function (k, v, s) { try { (s ? sessionStorage : localStorage).setItem(k, v); } catch (e) {} }
  };
  var state = { plat: store.get("fb-plat", true) || "", product: null, pendingFaq: null, pendingIntent: null };

  // ---------- UI ----------
  function hasOffer(p) { return !!p.offer && window.FigStore.active(p.offer); }
  function priceText(p) {
    if (!p.price) return "Free";
    var regular = "$" + p.price, now = window.FigStore.price(regular, p.id);
    if (p.msrp) return "Sale price " + now + " (MSRP $" + p.msrp + ")";
    if (now !== regular) return now + ", regular price " + regular;
    return regular + (hasOffer(p) ? ", or $39 for past paid customers until " + window.FigStore.deadline(p.offer) : "");
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  var launch = document.createElement("button");
  launch.type = "button";
  launch.className = "fb-launch";
  launch.setAttribute("aria-expanded", "false");
  launch.setAttribute("aria-controls", "fb-panel");
  /* The speech bubble is "message-square" from Feather, https://feathericons.com

   The MIT License (MIT)

   Copyright (c) 2013-2023 Cole Bemis

   Permission is hereby granted, free of charge, to any person obtaining a copy
   of this software and associated documentation files (the "Software"), to deal
   in the Software without restriction, including without limitation the rights
   to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
   copies of the Software, and to permit persons to whom the Software is
   furnished to do so, subject to the following conditions:

   The above copyright notice and this permission notice shall be included in all
   copies or substantial portions of the Software.

   THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
   IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
   FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
   AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
   LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
   OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
   SOFTWARE.
  */
  launch.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg><span>Ask us</span>';

  var nudge = document.createElement("div");
  nudge.className = "fb-nudge";
  nudge.setAttribute("role", "status");
  nudge.innerHTML = '<button type="button" class="fb-nudge-go">' +
    (pageProduct && !isHome ? "Questions about " + P[pageProduct].name + "? Or not sure it's the one? Ask here." : "Not sure which plugin fits? Two taps and I'll show you.") +
    '</button><button type="button" class="fb-nudge-x" aria-label="Dismiss">×</button>';

  var panel = document.createElement("div");
  panel.className = "fb-panel";
  panel.id = "fb-panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Fig Pro Audio assistant");
  panel.innerHTML =
    '<div class="fb-head"><img src="' + url("img/logo.png") + '" alt=""><div><strong>Fig Pro Audio</strong><span>Plugin finder and quick answers</span></div>' +
    '<button type="button" class="fb-restart" title="Start over" aria-label="Start over">↺</button>' +
    '<button type="button" class="fb-close" aria-label="Close">×</button></div>' +
    '<div class="fb-log" aria-live="polite"></div>' +
    '<form class="fb-form"><input type="text" placeholder="Ask a question…" aria-label="Your question" maxlength="300"><button type="submit">Ask</button></form>' +
    '<div class="fb-foot">Automated answers from our product pages. A person reads ' + mail + '.</div>';

  document.body.appendChild(panel);
  document.body.appendChild(nudge);
  document.body.appendChild(launch);
  // Keep the assistant in the page flow on phones so it cannot cover controls.
  var phone = window.matchMedia("(max-width: 700px)");
  function placeLaunch() {
    var footer = document.querySelector("footer");
    if (phone.matches && footer) {
      footer.parentNode.insertBefore(launch, footer);
      launch.style.cssText = "position:static;margin:20px auto";
      hideNudge();
    } else {
      launch.style.cssText = "";
      document.body.appendChild(launch);
    }
  }
  placeLaunch();
  phone.addListener(placeLaunch);

  var log = panel.querySelector(".fb-log");
  var input = panel.querySelector("input");

  function save() {
    // keep the conversation as you move between pages (this browser tab only)
    while (log.children.length > 40) log.removeChild(log.firstChild);
    store.set("fb-log-6", log.innerHTML, true);
  }
  function scroll() { log.scrollTop = log.scrollHeight; }

  function add(html, who, topic) {
    var d = document.createElement("div");
    d.className = "fb-msg " + (who === "user" ? "fb-user" : "fb-bot");
    if (topic === "price") d.setAttribute("data-prices", "");
    if (who === "user") d.textContent = html; else d.innerHTML = html;
    log.appendChild(d); scroll(); save();
    return d;
  }
  function chips(list) { // list of [action, label]
    if (!list.length) return;
    var wrap = document.createElement("div");
    wrap.className = "fb-chips";
    list.forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "fb-chip" + (c[2] ? " " + c[2] : "");
      b.setAttribute("data-fb", c[0]); b.textContent = c[1];
      wrap.appendChild(b);
    });
    log.appendChild(wrap); scroll(); save();
  }
  function intentChips() { return INTENT_ORDER.map(function (k) { return ["intent:" + k, INTENTS[k].label, "fb-chip-strong"]; }); }

  function card(id, why, step, intent) {
    var p = P[id];
    var amount = p.price ? '<span data-price="$' + p.price + '">' + window.FigStore.price("$" + p.price, id) + "</span>" : "Free";
    var price = '<span class="fb-price">' + (p.msrp ? "Sale " : "") + amount + "</span>";
    if (p.msrp) price += "<br>MSRP $" + p.msrp;
    var btns = p.price
      ? '<a class="fb-btn fb-btn-try" href="' + p.trial + '">Try free 14 days</a><a class="fb-btn fb-btn-buy" href="' + esc(window.FigStore.checkout(id, intent ? "finder" : "help", intent || "card")) + '">Buy ' + amount + "</a>"
      : '<a class="fb-btn fb-btn-buy" href="' + p.trial + '">Download free</a>';
    return '<div class="fb-card" data-product="' + id + '">' + (step ? '<div class="fb-step">' + step + "</div>" : "") +
      '<a class="fb-thumb' + (p.tall ? " tall" : "") + '" href="' + url(p.page) + '"><img src="' + url(p.img) + '" alt="" loading="lazy"></a>' +
      '<div class="fb-card-body"><div class="fb-card-top"><a class="fb-name" href="' + url(p.page) + '">' + p.name + '</a><span class="fb-role">' + p.role + "</span></div>" +
      '<p>' + esc(why || p.line) + "</p>" +
      '<div class="fb-card-buy"><div class="fb-cost">' + price + '</div><div class="fb-btns">' + btns + "</div></div></div></div>";
  }
  function cards(ids, whys, intent) {
    if (!ids.length) return;
    var html = ids.map(function (id, i) {
      return card(id, whys && whys[i], intent && ids.length > 1 ? i + 1 : 0, intent);
    }).join(intent ? '<div class="fb-arrow" aria-hidden="true">↓</div>' : "");
    var d = document.createElement("div");
    d.className = "fb-cards" + (intent ? " fb-chain" : "");
    if (ids.some(function (id) { return P[id].price; })) {
      html += '<p class="fb-license">Buying a plugin gives you a license to use it on 2 computers at a time. <a href="' + url("terms.html#license") + '">License terms</a></p>';
    }
    d.innerHTML = html;
    log.appendChild(d); scroll(); save();
  }

  function reply(fn) { setTimeout(fn, 280); }

  function askPlatform(next) {
    state.pendingIntent = next;
    add("Are you on a Mac or on Windows?", "bot");
    chips([["plat:mac", "Mac"], ["plat:win", "Windows"]]);
  }

  function showIntent(key) {
    var it = INTENTS[key];
    if (!state.plat) return askPlatform(key);
    var chain = it.chain.filter(function (c) { return P[c[0]][state.plat]; });
    var dropped = it.chain.length - chain.length;
    if (!chain.length) {
      add("No compatible plugins found for this selection. What are you working on?", "bot");
      return chips(INTENT_ORDER.filter(function (k) { return k !== "free"; }).map(function (k) { return ["intent:" + k, INTENTS[k].label]; }));
    }
    var intro = "<strong>" + it.title + ".</strong> " + (chain.length > 1 ? "Here they are in signal-chain order:" : "Here it is:");
    var introEl = add(intro, "bot");
    cards(chain.map(function (c) { return c[0]; }), chain.map(function (c) { return c[1]; }), key);
    var after = [];
    var paid = chain.filter(function (c) { return P[c[0]].price; });
    if (paid.length) after.push(trialInfo(P[paid[0][0]]));
    if (key === "bass") after.push("The FigSTRIP trial starts on first load, which can include a DAW scan.");
    if (paid.length < chain.length) after.push('For the free plugins, choose ACTIVATE FREE and sign in with a free account. <a href="' + url("support.html#free-activation") + '">Missing a license?</a>');
    if (dropped) after.push("Only compatible plugins are shown.");
    if (it.guide) after.push('Guide: <a href="' + url(it.guide[0]) + '">' + it.guide[1] + "</a>.");
    if (after.length) add(after.join(" "), "bot");
    chips([["faq:install", "How do I install?"], ["faq:price", "All prices"],
      ["swap:" + key, state.plat === "mac" ? "I'm on Windows" : "I'm on a Mac"], ["menu", "Something else"]]);
    log.scrollTop = Math.max(0, introEl.offsetTop - log.offsetTop - 10); // start reading at the top of the chain
  }

  function answerFaq(f, product) {
    var p = P[product || state.product || pageProduct || "figamp"];
    if (f.perProduct && !product && !state.product && !pageProduct) {
      state.pendingFaq = f.id;
      add("Which plugin is it for?", "bot");
      return chips(ORDER.map(function (id) { return ["prod:" + id, P[id].name]; }));
    }
    add(f.answer(p, state.plat), "bot", f.id);
    if (f.cards) cards(f.cards(p, state.plat));
    if (f.intents) return chips(intentChips());
    var next = (f.also || []).map(function (id) { var g = byId(id); return ["faq:" + id, g.label]; });
    if (f.id !== "human") next.push(["faq:human", "Talk to a person"]);
    next.push(["menu", "Something else"]);
    chips(next);
  }
  function byId(id) { return FAQ.filter(function (x) { return x.id === id; })[0]; }

  function norm(s) {
    // Match either regional spelling in customer questions.
    return " " + s.toLowerCase().replace(/\blicen[cs]e(s?)\b/g, "license$1")
      .replace(/[’']/g, "'").replace(/[?!.,]/g, " ").replace(/\s+/g, " ") + " ";
  }
  function mentionedProduct(t) {
    var al = { figamp: ["figamp", "fig amp"], figguteq: ["figguteq", "gut eq", "guteq", "guitar eq"], figstrip: ["figstrip", "fig strip", "channel strip"],
      figecho: ["figecho", "fig echo", "tape echo", "tape delay", "stereo delay", "slapback", "ping-pong", "ping pong"],
      figmeridian: ["figmeridian", "fig meridian", "meridian", "synth", "arpeggiator", "fig meridium"],
      figonseteq: ["figonset eq", "figonseteq", "fig onset eq", "fig onset", "onset eq", "figonset", "attack and body", "onset engine", "transient eq", "tonal eq"],
      figtecheq: ["figtech", "fig tech", "tech eq", "tube eq", "program eq", "pultec"], figverb: ["figverb", "fig verb", "reverb"] };
    for (var id in al) for (var i = 0; i < al[id].length; i++) if (t.indexOf(al[id][i]) >= 0) return id;
    return null;
  }
  function score(t, keys) {
    var s = 0;
    keys.forEach(function (k) {
      if (k === "\\$") { if (t.indexOf("$") >= 0) s += 1; return; }
      var kk = k.trim().length <= 3 ? " " + k.trim() + " " : k; // short keys match whole words only
      if (t.indexOf(kk) >= 0) s += k.length > 6 ? 3 : (k.trim().length <= 3 ? 1 : 2);
    });
    return s;
  }

  function ask(text) {
    add(text, "user");
    var t = norm(text);
    var prod = mentionedProduct(t);
    if (prod) state.product = prod;
    if (/\b(how many (computers|devices|machines|activations)|second (computer|device|machine)|activation limit|deactivate)\b/.test(t)) return reply(function () { answerFaq(byId("computers"), prod); });
    if (/\b(checksums?|sha[ -]?256|verify (the |my )?(installer|download))\b/.test(t)) return reply(function () { add('<a href="' + url("/support.html#checksums") + '">Check your installer against our SHA-256 list</a>. If the values differ, stop and email ' + mail + '.', "bot"); });
    if (prod === "figonseteq" && /\b(rescan|missing|insert|updating|update|find in my daw|not showing)\b/.test(t)) {
      return reply(function () {
        add('Look for FigOnset EQ under Fig Pro Audio. Updating from 1.4.3 or earlier? Save your settings as a user preset before installing. Then add FigOnset EQ again in those projects and load the preset. If you use 1.4.4 or later, you can update in place. Reopen your DAW and rescan plugins if needed. <a href="' + url("/support.html#onset-update") + '">Installation help</a>', "bot");
      });
    }
    if (/\bwindows\b|\bpc\b/.test(t)) setPlat("win");
    else if (/\bmac\b|macbook|imac|macos/.test(t)) setPlat("mac");
    var best = null, bestScore = 0;
    FAQ.forEach(function (f) { var s = score(t, f.keys); if (s > bestScore) { bestScore = s; best = f; } });
    if (score(t, byId("smartscreen").keys)) return reply(function () { answerFaq(byId("smartscreen"), prod); });
    if (t.indexOf("scan") >= 0 && t.indexOf("trial") >= 0) return reply(function () { answerFaq(byId("scan-trial"), prod); });
    if (/\btrial\b/.test(t) && /\b(ended|ends|expire[ds]?|over)\b/.test(t))
      return reply(function () { answerFaq(byId("trial-ended"), prod); });
    if (score(t, byId("missing-license").keys)) return reply(function () { answerFaq(byId("missing-license"), prod); });
    if (/\balready (paid|bought)\b/.test(t) && /\b(activate|activation|licen[cs]e)\b/.test(t))
      return reply(function () { answerFaq(byId("trial-ended"), prod); });
    // A specific sound takes precedence over generic words such as "presets".
    if (best && (best.id === "presets" || best.id === "amps" || best.id === "figamp-practice")) {
      var sound = ["rust-in-the-machine", "short-stops", "tape-preset", "horizon-midi", "horizon-chords"].find(function (id) {
        return score(t, byId(id).keys);
      });
      if (sound) return reply(function () { answerFaq(byId(sound), prod); });
    }
    var finder = score(t, FINDER_KEYS);
    var intent = null;
    if (/\b(vocal|drum|mixing|mix)\b/.test(t)) intent = "mixing";
    if (/master/.test(t)) intent = "master";
    if (/already recorded|recorded guitar|real amp/.test(t)) intent = "recorded";
    reply(function () {
      if (intent && bestScore < 3) return showIntent(intent);
      if (best && bestScore >= finder) return answerFaq(best, prod);
      if (prod && !best) {
        add(P[prod].name + ", in short:", "bot");
        cards([prod]);
        return chips([["faq:install", "Install " + P[prod].name], ["faq:system", "Requirements"], ["menu", "Something else"]]);
      }
      if (finder > 0) { add("Happy to help you choose. What are you working on?", "bot"); return chips(intentChips()); }
      add("I'm not sure about that one. Pick what you're working on, or a common question, or email " + mail + " and a person will help.", "bot");
      chips(intentChips().concat([["faq:install", "Install"], ["faq:activate", "Activate"], ["faq:human", "Talk to a person"]]));
    });
  }

  function setPlat(p) { state.plat = p; store.set("fb-plat", p, true); }

  function greet() {
    if (onSupport) {
      add("Hi! Ask a question about installing, activating or trials, or pick one below. A person also reads " + mail + ".", "bot");
      return chips([["faq:install", "Install"], ["faq:activate", "Activate my license"], ["faq:trial", "Free trials"], ["faq:daw", "My DAW doesn't show it"], ["faq:smartscreen", "Installer warning"], ["faq:human", "Talk to a person"]]);
    }
    if (pageProduct && !isHome) {
      var p = P[pageProduct];
      add("Hi! Ask me anything about " + p.name + ", or tell me what you're working on and I'll show you which Fig Pro Audio plugins fit.", "bot");
      return chips([["faq:install", "Install " + p.name], ["faq:activate", "Activate"], ["faq:system", "Requirements"], ["menu", "Which plugin is for me?"]]);
    }
    add("Hi! What are you working on? Pick one and I'll show you the plugins for it, in signal-chain order. Or type a question.", "bot");
    chips(intentChips());
  }

  function act(a) {
    var parts = a.split(":"), k = parts[0], v = parts[1];
    var labelFor = { "plat:mac": "Mac", "plat:win": "Windows" };
    if (k === "intent") { add(INTENTS[v].label, "user"); reply(function () { showIntent(v); }); }
    else if (k === "plat") {
      add(labelFor[a], "user"); setPlat(v);
      reply(function () { var i = state.pendingIntent; state.pendingIntent = null; if (i) showIntent(i); else { add("Got it. What are you working on?", "bot"); chips(intentChips()); } });
    }
    else if (k === "faq") { var f = byId(v); add(f.label, "user"); reply(function () { answerFaq(f); }); }
    else if (k === "prod") {
      add(P[v].name, "user"); state.product = v;
      var pf = state.pendingFaq && byId(state.pendingFaq); state.pendingFaq = null;
      reply(function () { if (pf) answerFaq(pf, v); else { cards([v]); } });
    }
    else if (k === "swap") {
      var other = state.plat === "mac" ? "win" : "mac";
      add(other === "mac" ? "I'm on a Mac" : "I'm on Windows", "user"); setPlat(other);
      reply(function () { showIntent(v); });
    }
    else if (k === "menu") { add("Something else", "user"); reply(function () { add("What are you working on? Or type any question.", "bot"); chips(intentChips().concat([["faq:compare", "How do they differ?"], ["faq:human", "Talk to a person"]])); }); }
  }

  log.addEventListener("click", function (e) {
    var b = e.target.closest("[data-fb]");
    if (b) { act(b.getAttribute("data-fb")); return; }
    if (e.target.closest("a")) store.set("fb-open", "1", true); // reopen on the next page
  });

  function isOpen() { return panel.classList.contains("open"); }
  var returnFocus;
  function open(on, opts) {
    if (on && !isOpen()) returnFocus = (opts && opts.trigger) || launch;
    if (!on && returnFocus) returnFocus.focus({ preventScroll: true });
    panel.classList.toggle("open", on);
    launch.setAttribute("aria-expanded", on ? "true" : "false");
    hideNudge();
    if (on) {
      store.set("fb-nudge-off", "1", true);
      if (!log.children.length && !(opts && opts.quiet)) greet();
      if (!(opts && opts.noFocus) && window.matchMedia("(pointer: fine)").matches) input.focus();
    }
  }
  function restart() {
    log.innerHTML = ""; state.pendingFaq = state.pendingIntent = null; save(); greet();
  }

  launch.addEventListener("click", function () { open(!isOpen()); });
  panel.querySelector(".fb-close").addEventListener("click", function () { open(false); });
  panel.querySelector(".fb-restart").addEventListener("click", restart);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && isOpen()) { open(false); } });
  panel.querySelector("form").addEventListener("submit", function (e) {
    e.preventDefault();
    var q = input.value.trim();
    if (!q) return;
    input.value = "";
    ask(q);
  });

  // Anything on the page with data-fb-intent opens the finder on that answer.
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-fb-intent]");
    if (!t) return;
    e.preventDefault();
    var k = t.getAttribute("data-fb-intent");
    open(true, { quiet: true, noFocus: true, trigger: t });
    panel.querySelector(".fb-close").focus({ preventScroll: true });
    if (!INTENTS[k]) { if (log.children.length) act("menu"); else greet(); return; }
    act("intent:" + k);
  });

  // ---------- Nudge ----------
  function hideNudge() { nudge.classList.remove("show"); }
  function showNudge() {
    if (phone.matches || isOpen() || store.get("fb-nudge-off", true) || store.get("fb-nudge-x")) return;
    nudge.classList.add("show");
  }
  nudge.querySelector(".fb-nudge-go").addEventListener("click", function () { open(true); });
  nudge.querySelector(".fb-nudge-x").addEventListener("click", function () { hideNudge(); store.set("fb-nudge-x", "1"); });
  if (!onSupport) {
    setTimeout(showNudge, 25000);
    var nudged = false;
    window.addEventListener("scroll", function () {
      if (nudged) return;
      var h = document.documentElement;
      if ((h.scrollTop + h.clientHeight) / h.scrollHeight > 0.6) { nudged = true; showNudge(); }
    }, { passive: true });
  }

  // ---------- Restore the conversation from the last page ----------
  // Refresh answers in both restored conversations and tabs left open.
  function refreshAnswers() {
    log.querySelectorAll("[data-prices]").forEach(function (answer) {
      var current = byId("price").answer();
      if (answer.textContent !== current) answer.textContent = current;
    });
  }
  document.addEventListener("figstore:refresh", refreshAnswers);
  var saved = store.get("fb-log-6", true);
  if (saved) {
    log.innerHTML = saved;
    window.FigStore.updatePrices(log);
    refreshAnswers();
  }
  if (state.plat === "") { var g = guessPlatform(); if (g) state.plat = g; }
  if (store.get("fb-open", true)) { store.set("fb-open", "", true); open(true, { quiet: true, noFocus: true }); scroll(); }

  window.FigChat = { open: function () { open(true); }, intent: function (k) { open(true, { quiet: true }); act("intent:" + k); } };
})();
