import type { HexaPose, RestyPose } from "./levels";

// level 4: hexa on the left, resty on the right, both with a health bar.
// every pose is its own png, the css animation only adds a bit of motion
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

// hexa has no idle pose of her own, pointing at resty looks right in the ring
const hexaArt = (pose: HexaPose) => "/assets/hexa-" + (pose === "idle" ? "point" : pose) + ".png";

export default function Arena({ round, hexa, resty, hexaHp, restyHp }: Props) {
  return (
    <div className="arena">
      {round && <p className="round">{round}</p>}
      <div className="fighter">
        <b>HEXA</b>
        <Bar hp={hexaHp} />
        {/* key restarts the animation when the pose changes */}
        <img key={hexa} className={"pose-" + hexa} src={hexaArt(hexa)} alt={"Hexa, " + hexa} width={128} height={128} />
      </div>
      <div className="fighter">
        <b>RESTY</b>
        <Bar hp={restyHp} />
        <img key={resty} className={"pose-" + resty} src={"/assets/resty-" + resty + ".png"} alt={"Resty, " + resty} width={128} height={128} />
      </div>
    </div>
  );
}
