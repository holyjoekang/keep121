> 2026년 12월 20일부터 [일출 테마](sunrise-2027.md)를 사용합니다. 아래는 이전 크리스마스 화면의 기록입니다.

# Keep Family Christmas landing theme

The seasonal presentation is limited to service landing pages. News editions,
business signals, profile information, quizzes, and their schedules are maintained
by their existing content workflows.

## Active pages

- `https://keep121.co.kr/signal/`
- `https://keep121.co.kr/expert/`
- `https://keep121.co.kr/home/`
- `https://keep121.co.kr/news/`
- `https://keep121.co.kr/trend/`
- `https://keep121.co.kr/trend/jokes/`

The related KeepMentor and KeepTrip implementations use the same renderer and
scene stylesheet, copied into their own public assets. They are released from
their separate repositories. KeepGuide's attendance workflow is not a marketing
landing page and does not load the decorative scene.

## Shared implementation

`assets/js/holiday-3d.js` exports `mountHolidayScene(element, {variant})` and
`bootHolidayScenes(root)`. The mount function is idempotent and returns a disposer
for React navigation. Static pages automatically mount `[data-holiday-scene]`.
The existing local Three.js version and MIT license are retained in
`assets/vendor/`; the Expert carousel imports this same copy.

`assets/css/holiday-3d.css` owns the scene, compact controls, and static fallback.
`assets/css/holiday-landings.css` scopes the seasonal layout and colors to the six
landing heroes. Navigation and ordinary content keep the family design system.

The December 15 snow-globe edition adds a visible glass vessel, a crimson and
gold pedestal, a decorated tree, illuminated ornaments, gifts, a miniature house,
and continuous snow inside the glass. A white-bearded Santa in a red sleigh and
an antlered, red-nosed Rudolph orbit the tree independently of the glass vessel.
Both characters start at the front so they remain recognizable in compact views.
Scene variants retain each service's colors. Visitors can rotate with a horizontal
drag or arrow keys, pause movement, change lighting, or shake the globe to stir
the snow. Native vertical touch scrolling remains available.

Motion stops offscreen and in hidden tabs. Reduced-motion preference starts
with a static scene. The renderer caps pixel density and updates at 30fps.
WebGL2 failure leaves the detailed glass/Santa/Rudolph illustration in
`assets/pics/holiday-snowglobe.svg` and all service actions usable; JavaScript
failure also leaves this CSS-backed illustration available. Asset URLs use the
`snowglobe-20261215` version so repeat visitors receive the new presentation.

## Generators

Run `python scripts/holiday_theme.py` to apply the decoration idempotently.
The active Expert, Home, and Signal generators reapply the same function after
writing their landing output. Expert's source remains `expert/landing.html`.
Home's old garden is not initialized while the seasonal scene is present; its
five destination links and homepage planner remain available.

## Required validation

The existing `Keep family UI QA` workflow remains the merge gate. Its seasonal
step additionally runs `scripts/qa_holiday_ui.cjs`, renders actual WebGL2 with
Chromium/SwiftShader, and uploads page/hero screenshots and `results.json`.

Coverage includes all six routes at 390, 768, and 1440 CSS pixels; selected routes
at 320 pixels; blocked-WebGL fallback; readable headings and touch targets;
pause/resume, lighting, keyboard rotation, reduced motion; compact menus; and
the existing service entry actions. The snow-globe checks observe rendered
frames, actual character positions and snow-particle movement, verify that
pausing freezes the scene, and verify shake behavior. Review screenshots use
the front-facing character position. Screenshots are CI review evidence, not
public site assets.
