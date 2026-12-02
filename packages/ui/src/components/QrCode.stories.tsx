import type { Meta, StoryObj } from "@storybook/react-vite";
import { QrCode } from "./QrCode.tsx";

const meta = {
  title: "Components/QrCode",
  component: QrCode,
  args: {
    value: "otpauth://totp/Fundus:ada%40example.com?secret=JBSWY3DPEHPK3PXP&issuer=Fundus",
    label: "QR code for your authenticator app",
  },
} satisfies Meta<typeof QrCode>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Large: Story = { args: { className: "size-64" } };
