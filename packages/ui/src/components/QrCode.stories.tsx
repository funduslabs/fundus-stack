import type { Meta, StoryObj } from "@storybook/react-vite";
import { QrCode } from "./QrCode.tsx";

const meta: Meta<typeof QrCode> = {
  title: "Components/QrCode",
  component: QrCode,
  args: {
    value: "otpauth://totp/Fundus:ada%40example.com?secret=JBSWY3DPEHPK3PXP&issuer=Fundus",
    label: "QR code for your authenticator app",
  },
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};

export const Large: IStory = { args: { className: "size-64" } };
