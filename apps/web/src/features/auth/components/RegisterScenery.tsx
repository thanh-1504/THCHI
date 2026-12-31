import mascot from '../../../assets/mascot.webp';
import { AppleIcon, BookIcon, PlaneIcon } from '../../../components/icons';
import { BRAND_NAME } from '../../../config/brand';
import { Cloud } from './Cloud';
import { Flower } from './Flower';
import { Scenery } from './Scenery';
import { WordCard } from './WordCard';

export function RegisterScenery() {
  return (
    <Scenery>
      <div className="relative p-9">
        <p className="text-[32px] leading-10 font-bold">Mỗi ngày vài từ,<br />nhớ thật lâu</p>
        <p className="mt-2 max-w-[300px] leading-6">Lưu từ vào Sổ tay, {BRAND_NAME} nhắc bạn ôn đúng lúc.</p>
      </div>
      <div aria-hidden="true">
        <Flower className="bottom-[53px] left-[47px] w-[34px]" petal="#ffd76b" />
        <Flower className="bottom-[28px] left-[117px] w-[25px]" petal="#fff3cf" />
        <Cloud className="top-[21px] right-6 w-[106px]" />
        <Cloud className="top-[256px] right-[59px] w-[158px]" />
        <div className="absolute bottom-[34px] left-[150px] h-10 w-[230px] rounded-full bg-[#4f9b68]/25 blur-lg" />
        <img src={mascot} alt="" className="absolute bottom-[39px] left-[134px] w-[269px]" />
        <WordCard className="top-[263px] left-[25px] -rotate-6" icon={<AppleIcon />} color="bg-[#ffe6dc] text-[#ff8a75]" word="apple" meaning="quả táo" />
        <WordCard className="top-[184px] left-[356px] rotate-6" icon={<PlaneIcon />} color="bg-[#e0f1ff] text-primary" word="travel" meaning="du lịch" />
        <WordCard className="top-[552px] left-[355px] -rotate-3" icon={<BookIcon />} color="bg-[#e0f5e8] text-[#1b7f4d]" word="book" meaning={<>quyển<br />sách</>} />
      </div>
    </Scenery>
  );
}
