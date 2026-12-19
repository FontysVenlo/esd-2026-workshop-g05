import type { HexaPose, RestyPose } from "./levels";

// level 4: hexa on the left, resty on the right, both with a health bar.
// the poses are css animations on the placeholders for now
type Props = {
  round?: string;
  hexa: HexaPose;
  resty: RestyPose;
  hexaHp: number;
  restyHp: number;
};

function Bar({ hp }: { hp: number }) {
  return (
    <div className="hp">
      <div style={{ width: hp + "%" }} />
    </div>
  );
}

export default function Arena({ round, hexa, resty, hexaHp, restyHp }: Props) {
  return (
    <div className="arena">
      {round && <p className="round">{round}</p>}
      <div className="fighter">
        <b>HEXA</b>
        <Bar hp={hexaHp} />
        {/* key restarts the animation when the pose changes */}
        <img key={hexa} className={"pose-" + hexa} src="/hexa.png" alt={"Hexa, " + hexa} width={96} height={96} />
      </div>
      <div className="fighter">
        <b>RESTY</b>
        <Bar hp={restyHp} />
        <img key={resty} className={"pose-" + resty} src="/resty.png" alt={"Resty, " + resty} width={96} height={96} />
      </div>
    </div>
  );
}
