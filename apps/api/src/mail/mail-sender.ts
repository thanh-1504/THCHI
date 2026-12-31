export interface Mail {
  to: string;
  subject: string;
  text: string;
}

// Lớp trung gian gửi email. Dev ghi ra file; khi ra mắt thay bằng Resend (thiết kế kỹ thuật 5.4).
export abstract class MailSender {
  abstract send(mail: Mail): Promise<void>;
}
