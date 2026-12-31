import type { Mail } from '../../../mail/mail-sender.js';

export function otpMail(to: string, code: string): Mail {
  return {
    to,
    subject: 'Mã xác nhận đăng ký THCHI',
    text: `Mã xác nhận của bạn là ${code}\n\nMã có hiệu lực trong 5 phút. Nếu bạn không đăng ký THCHI, hãy bỏ qua email này.`,
  };
}
