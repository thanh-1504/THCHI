import mascotLetter from '../../../assets/mascot-letter.webp';
import { Cloud } from './Cloud';
import { Flower } from './Flower';
import { Scenery } from './Scenery';

export function OtpScenery() {
  return (
    <Scenery hillClassName="h-[174px]">
      <Flower className="bottom-[50px] left-[60px] w-[31px]" petal="#ffd76b" />
      <Flower className="bottom-[27px] left-[125px] w-[24px]" petal="#fff3cf" />
      <Flower className="right-[71px] bottom-[57px] w-[22px]" petal="#ffd76b" />
      <Cloud className="top-[128px] right-[36px] w-[141px]" />
      <Cloud className="top-[256px] left-[5px] w-[136px]" />
      <div className="absolute bottom-[32px] left-[165px] h-8 w-[215px] rounded-full bg-[#4f9b68]/20 blur-lg" />
      <img src={mascotLetter} alt="" className="absolute bottom-[32px] left-[120px] w-[290px]" />
    </Scenery>
  );
}
