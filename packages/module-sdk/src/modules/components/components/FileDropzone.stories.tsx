import type { Meta, StoryObj } from "@storybook/react-vite";
import { ImageUp } from "lucide-react";
import { type JSX, useState } from "react";
import { FileDropzone } from "./FileDropzone.tsx";
import { Text } from "./Text.tsx";

const meta: Meta<typeof FileDropzone> = {
  title: "Forms/FileDropzone",
  component: FileDropzone,
  args: {
    title: "Upload Image",
    hint: "Drag an image here, or click to choose one. PNG or JPEG, at most 1 MB.",
    label: "Image file",
    icon: <ImageUp />,
    accept: ".png,.jpg,.jpeg",
    className: "max-w-lg",
    onFile: () => undefined,
  },
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};

export const Disabled: IStory = { args: { disabled: true } };

function ChosenFile(): JSX.Element {
  const [name, setName] = useState("No file yet");
  function handleFile(file: File): void {
    setName(file.name);
  }
  return (
    <div className="flex max-w-lg flex-col gap-3">
      <FileDropzone
        title="Upload File"
        hint="Drag a file here, or click to choose one."
        label="File"
        onFile={handleFile}
      />
      <Text tone="muted">{name}</Text>
    </div>
  );
}

/** Drop or choose a file to see its name. */
export const TakesAFile: IStory = { render: () => <ChosenFile /> };
