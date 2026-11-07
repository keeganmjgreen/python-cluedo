import { Suspense } from "react";
import { ClientGameplayBox } from "./clientGameplayBox";
import { bodyFont, headingFont } from "./fonts";

export default function Home() {
  return (
    <div className={`container ${bodyFont.className}`}>
      <div className="info-box">
        <h1 className={headingFont.className}>Cluedo Solver</h1>
        <p>
          Beat your friends and family at the classic board game Cluedo (Clue in
          North America). Enter your gameplay to a boolean satisfiability solver
          and let it solve the crime for you faster than your opponents. Learn
          more about how it works{" "}
          <a href="https://keeganmjgreen.github.io/blog/readme/">here</a>.
        </p>
        <p>
          Game data is stored in the URL &ndash; no cookies required. To save
          your game, simply bookmark the site. Use your browser&apos;s back/forward
          buttons to undo/redo game history.
        </p>
        <p>
          Board games not nerdy enough for you? Try the{" "}
          <a href="https://github.com/keeganmjgreen/python-cluedo/#cluedo-assistant">
            Cluedo Solver CLI
          </a>
          :
        </p>
        <img
          src="/assistant_cli_screenshot.png"
          style={{ maxWidth: "300px", margin: "0 auto", display: "block" }}
        ></img>
        <p>
          Cluedo Solver is a tool not affiliated with Cluedo, Clue, Hasbro or
          any other trademark holders.
        </p>
      </div>
      <div className="gameplay-box">
        <Suspense>
          <ClientGameplayBox />
        </Suspense>
      </div>
    </div>
  );
}
