import { useState } from "react";

export default function Page() {
  const [greeting] = useState("Hello from fundus_sample");
  return <p data-testid="remote-page">{greeting}</p>;
}
