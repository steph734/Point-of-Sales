export default function Showcase({ recovery }: { recovery: boolean }) {
  return (
    <aside className="showcase">
      <h2>
        {recovery ? "Let's get you back" : 'Make every shift'}
        <br />
        {recovery ? 'behind the counter.' : 'feel a little easier.'}
      </h2>
      <p className="pitch">
        {recovery
          ? 'Forgotten passwords happen, even on the busiest shifts.'
          : 'A friendly point of sale to keep the everyday moving, from first checkout to closing time.'}
      </p>
      <div className="art">
        <Counter recovery={recovery} />
      </div>
      <p className="tagline">Simple tools for the people behind the counter.</p>
    </aside>
  )
}

const TILES = ['#cfebd9', '#fbd9b0', '#cfebd9', '#fbd9b0', '#cfebd9', '#d5e4f7', '#cfebd9', '#d5e4f7', '#fbd9b0']
const BARS = [24, 28, 20, 28, 20, 26, 22, 26, 24]

// Coordinates match the 1440×900 design mock.
function Counter({ recovery }: { recovery: boolean }) {
  return (
    <svg viewBox="752 300 584 472" aria-hidden="true">
      {/* arch, lamp and shelves */}
      <path d="M812 661V520c0-119 104-216 232-216s232 97 232 216v141z" fill="#17503a" />
      <path d="M1044 304v66" stroke="#cfebd9" strokeWidth="3" />
      <path d="M1007 404c0-21 16-38 37-38s37 17 37 38z" fill="#f2a65a" />
      <ellipse cx="1044" cy="405" rx="16" ry="7" fill="#fff3d6" />
      <rect x="850" y="423" width="22" height="35" rx="5" fill="#8fc8a8" />
      <rect x="853" y="417" width="16" height="8" rx="2" fill="#f2a65a" />
      <rect x="877" y="434" width="22" height="24" rx="5" fill="#fbd9b0" />
      <rect x="880" y="427" width="16" height="8" rx="2" fill="#cfebd9" />
      <rect x="842" y="458" width="64" height="7" rx="3.500" fill="#cfebd9" />
      <rect x="1199" y="401" width="23" height="30" rx="3" fill="#f2a65a" />
      <rect x="1227" y="409" width="23" height="22" rx="3" fill="#8fc8a8" />
      <rect x="1193" y="431" width="64" height="7" rx="3.500" fill="#cfebd9" />

      {/* monitor */}
      <rect x="1026" y="612" width="36" height="42" fill="#0a241a" />
      <rect x="996" y="647" width="96" height="16" rx="7" fill="#0a241a" />
      <rect x="916" y="444" width="256" height="174" rx="16" fill="#0a241a" />
      <rect x="928" y="455" width="232" height="151" rx="7" fill="#fff" />
      {recovery ? <LockScreen /> : <SalesScreen />}

      {/* plant, printer and cup */}
      <path d="M791 634c-18-2-27-17-25-37 18 4 28 18 25 37z" fill="#8fc8a8" />
      <path d="M793 634c-6-21 3-40 23-47 4 23-4 40-23 47z" fill="#8fc8a8" />
      <path d="M774 634h36l-5 28h-26z" fill="#f2a65a" />
      <path d="M823 621v-98l8.750 7 8.750-7 8.750 7 8.750-7 8.750 7 8.750-7 8.750 7 8.750-7v98z" fill="#fff" />
      <g fill="#aab7b1">
        <rect x="833" y="544" width="43" height="5" rx="2" />
        <rect x="833" y="558" width="33" height="5" rx="2" />
        <rect x="833" y="571" width="43" height="5" rx="2" />
        <rect x="833" y="585" width="27" height="5" rx="2" />
      </g>
      <rect x="848" y="599" width="35" height="7" rx="3" fill="#0a241a" />
      <rect x="810" y="620" width="95" height="41" rx="13" fill="#d9ebe0" />
      <rect x="819" y="618" width="76" height="7" rx="3.500" fill="#0a241a" />
      <circle cx="887" cy="643" r="5" fill="#106b47" />
      <path d="M924 621h38l-4 40h-30z" fill="#fff" />
      <path d="M926 635h34l-1.500 14h-31z" fill="#f2a65a" />
      <rect x="920" y="616" width="46" height="8" rx="3" fill="#0a241a" />

      {recovery ? <RecoveryProps /> : <CheckoutProps />}

      {/* counter */}
      <rect x="772" y="676" width="544" height="93" fill="#c9e5d5" />
      <rect x="772" y="676" width="544" height="9" fill="#a9cdb9" />
      <path d="M827 678v91m54-91v91m55-91v91m54-91v91m54-91v91m55-91v91m54-91v91m54-91v91m55-91v91" stroke="#a5d0b8" strokeWidth="2.500" />
      <rect x="755" y="661" width="578" height="17" rx="8" fill="#f2a65a" />
    </svg>
  )
}

function SalesScreen() {
  return (
    <>
      <path d="M928 481v-19c0-4 3-7 7-7h218c4 0 7 3 7 7v19z" fill="#e3f1e8" />
      <circle cx="941" cy="468" r="5" fill="#106b47" />
      <rect x="951" y="465" width="45" height="6" rx="3" fill="#106b47" />
      {TILES.map((fill, i) => {
        const x = 937.500 + (i % 3) * 45.500
        const y = 490 + Math.floor(i / 3) * 38
        return (
          <g key={i}>
            <rect x={x} y={y} width="41" height="33" rx="6" fill={fill} />
            <rect x={x + 6} y={y + 23} width={BARS[i]} height="4" rx="2" fill="#0a241a" opacity=".5" />
          </g>
        )
      })}
      <path d="M1079 489v110" stroke="#d8e0dc" strokeWidth="1.500" />
      <g fill="#aab7b1">
        <rect x="1088" y="492" width="38" height="5" rx="2" />
        <rect x="1088" y="508" width="30" height="5" rx="2" />
        <rect x="1088" y="523" width="42" height="5" rx="2" />
        <rect x="1137" y="492" width="14" height="5" rx="2" />
        <rect x="1137" y="508" width="14" height="5" rx="2" />
        <rect x="1137" y="523" width="14" height="5" rx="2" />
      </g>
      <rect x="1088" y="549" width="24" height="7" rx="3" fill="#0a241a" />
      <rect x="1125" y="549" width="26" height="7" rx="3" fill="#0a241a" />
      <rect x="1088" y="570" width="65" height="27" rx="7" fill="#106b47" />
      <rect x="1106" y="581" width="29" height="6" rx="3" fill="#fff" />
      <circle cx="1172" cy="450" r="27" fill="#9fdcb8" stroke="#0f3b2a" strokeWidth="6" />
      <path d="m1160 450 9 9 16-17" fill="none" stroke="#0a241a" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    </>
  )
}

function CheckoutProps() {
  return (
    <>
      {/* card, terminal and bag */}
      <g transform="rotate(-13 1240 539)">
        <rect x="1203" y="516" width="74" height="47" rx="7" fill="#f2a65a" />
        <rect x="1213" y="531" width="14" height="11" rx="2" fill="#fff3d6" />
        <rect x="1213" y="549" width="43" height="5" rx="2" fill="#7a3f0c" />
      </g>
      <path d="M1213 569q13 7 27 0M1208 574q18 10 37 0" fill="none" stroke="#cfebd9" strokeWidth="2.500" strokeLinecap="round" />
      <rect x="1197" y="583" width="58" height="79" rx="10" fill="#0a241a" />
      <rect x="1205" y="591" width="42" height="27" rx="4" fill="#9fdcb8" />
      {[629, 641].flatMap((y) =>
        [1212, 1226, 1240].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="4" fill="#cfebd9" />),
      )}
      <rect x="1209" y="648" width="34" height="6" rx="3" fill="#cfebd9" />
      <path d="M1278 607v-6c0-16 24-16 24 0v6" fill="none" stroke="#8a5a2b" strokeWidth="4" />
      <path d="M1265 604h50l5 58h-60z" fill="#dca96c" />
      <circle cx="1290" cy="633" r="11" fill="#0f3b2a" />
    </>
  )
}

function LockScreen() {
  return (
    <>
      <path d="M1023 512v-13a21 21 0 0 1 42 0v13" fill="none" stroke="#106b47" strokeWidth="10" />
      <rect x="1007" y="507" width="74" height="57" rx="9" fill="#106b47" />
      <circle cx="1044" cy="530" r="8" fill="#fff" />
      <rect x="1040.500" y="530" width="7" height="19" rx="3" fill="#fff" />
      {[995, 1014, 1033, 1053].map((x) => (
        <circle key={x} cx={x} cy="585" r="6" fill="#0a241a" />
      ))}
      {[1072, 1092].map((x) => (
        <circle key={x} cx={x} cy="585" r="5" fill="none" stroke="#8a9891" strokeWidth="2.500" />
      ))}
      <circle cx="920" cy="453" r="28" fill="#f2a65a" stroke="#0f3b2a" strokeWidth="5" />
      <path d="M911 445c1-13 19-13 19-1 0 8-10 8-10 18" fill="none" stroke="#0f3b2a" strokeWidth="6.500" strokeLinecap="round" />
      <circle cx="920" cy="470" r="4" fill="#0f3b2a" />
    </>
  )
}

function RecoveryProps() {
  return (
    <>
      {/* note with a key, tucked into the envelope */}
      <g transform="rotate(-8 1239 526)">
        <rect x="1194" y="496" width="91" height="62" rx="8" fill="#fff" />
        <circle cx="1216" cy="523" r="9" fill="none" stroke="#106b47" strokeWidth="5" />
        <path d="M1225 523h42m-13 0v10m11-10v10" fill="none" stroke="#106b47" strokeWidth="5" />
      </g>
      <g transform="rotate(-8.500 1247 579)">
        <rect x="1187" y="541" width="120" height="76" rx="8" fill="#f2a65a" />
        <path d="m1190 545 57 37 57-37" fill="none" stroke="#7a3f0c" strokeWidth="3.500" strokeLinejoin="round" />
      </g>
      <path d="M1195 631h29m-20 12h43" stroke="#cfebd9" strokeWidth="3" strokeLinecap="round" />
      <circle cx="1267" cy="649" r="8" fill="none" stroke="#cfebd9" strokeWidth="5" />
      <path d="M1275 649h36m-12 0v9m10-9v9" fill="none" stroke="#cfebd9" strokeWidth="5" />
    </>
  )
}
