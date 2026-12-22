# FROM ZERO — Game design v0.1

Status: initial approved concept; detailed balance and implementation pending.

## Vision
A mobile-first single-player economic sandbox. Start with a neglected garage, old van, basic tools and €500. Progress from hands-on work to managing interconnected businesses. No combat, mandatory ads, premium energy or artificial level gates.

## Core loop
Find opportunities → acquire inputs → perform work → deliver or sell outputs → reinvest → automate → expand. Prices and demand respond to supply; opportunities vary. Progress comes from capital, equipment, space and resources rather than arbitrary levels.

## Two modes
Personal: move a character, interact with equipment, vehicles and NPCs. Management: zoom out, place buildings, assign jobs, manage inventory and inspect finances. Both modes share the same simulation and save state. Touch-first controls, one-button mode switching.

## First playable release
One small region with garage, market, recycling yard and delivery destinations. Three interconnected businesses: vehicle repair, recycling and logistics. Start with repair, delivery or salvage contracts. Implement real inventory transfers, timed jobs, operating costs, rewards and worker assignments. No multiplayer or additional industries until the core loop is tested.

## World and presentation
2D pixel-art, animated machines, vehicles and workers. Day/night and weather are later enhancements. Region growth and competition are later simulation features, not promises for the first release.

## Technical direction
Plain HTML/CSS/JavaScript, Canvas 2D, no bundler or mandatory server. Separate simulation from rendering and input. Proposed modules: game loop, world, entities, economy, jobs, inventory, construction, input, renderer, UI, localization, persistence. Use a fixed simulation step, bounded catch-up and versioned local saves. Slovak and English strings separate from logic. Mobile performance testing before expansion.

## Acceptance criteria for prototype
Player can move and switch modes, accept a contract, acquire required inputs, complete work, deliver output, receive payment, and save/reload without losing progress. Prevent duplicate payouts and negative inventory. All actions usable on touch screens. Test economic balance and usability before expanding scope.

## Later roadmap
Employees and automation, conveyors and production chains, competing firms, dynamic regional demand, agriculture, energy, real estate, manufacturing. Android packaging and Google Play release only after a stable playable build.

## Open decisions
Exact camera projection, art assets and licensing, map size, controls, job duration, prices, worker wages and market model require prototype testing. No final monetization decision.
