import OtherWay from "@/components/OtherWay";
import TripFrame from "@/components/TripFrame";
import teAnau from "@data/nz-te-anau.json";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({ title: "Te Anau 和 Milford 走法", description: "新西兰参考路线的另一种走法：Wānaka 之后去 Te Anau 住两晚，坐大巴加游船看 Milford Sound，第三天到皇后镇。" });

export default function TeAnauPage() {
  return (
    <TripFrame trip="nz" view="te-anau">
      <OtherWay way={teAnau} preset="te-anau" />
    </TripFrame>
  );
}
