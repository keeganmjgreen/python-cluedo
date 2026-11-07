"use client";

import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { JSX, useEffect, useRef, useState } from "react";
import z from "zod";
import { getGameData } from "./api";
import { GAME_HISTORY_PARAM } from "./consts";
import { headingFont, monospaceFont } from "./fonts";
import {
  ChoiceEntryForm,
  MultiChoiceEntryForm,
  PlayerNamesEntryForm,
} from "./forms";
import { GameDataType, GameHistoryItem, MessageType } from "./models";

const Plot = dynamic(() => import("react-plotly.js"), {
  ssr: false,
});

export function ClientGameplayBox() {
  const gameHistoryParam = useSearchParams().get(GAME_HISTORY_PARAM);
  const [loaded, setLoaded] = useState<{
    gameHistoryParam: string | null;
    gameData: GameDataType;
  } | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    (async () => {
      const gameHistory = gameHistoryParam ? JSON.parse(gameHistoryParam) : [];
      return getGameData(
        z.array(GameHistoryItem).parse(gameHistory),
        controller.signal,
      );
    })()
      .then((gameData) => {
        setLoaded({ gameHistoryParam, gameData });
        setFailed(false);
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          console.error(error);
          setFailed(true);
        }
      });
    return () => controller.abort();
  }, [gameHistoryParam]);

  if (failed) {
    return (
      <div className="gameplay-messages">
        <p>Something went wrong loading this game. Please try again.</p>
      </div>
    );
  }
  if (loaded === null) {
    return (
      <div className="gameplay-messages">
        <p>Loading&hellip;</p>
      </div>
    );
  }
  return (
    <GameplayContent
      gameData={loaded.gameData}
      solving={loaded.gameHistoryParam !== gameHistoryParam}
    />
  );
}

function GameplayContent(props: { gameData: GameDataType; solving: boolean }) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom / last message:
  useEffect(() => {
    if (
      props.gameData.messages[props.gameData.messages.length - 1].type !==
      "player_names_entry_request"
    ) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [props.gameData.messages, props.solving]);

  const plot: JSX.Element = props.gameData.latestProbabilitiesData ? (
    <Plot
      data={[
        {
          z: props.gameData.latestProbabilitiesData.matrix,
          x: props.gameData.latestProbabilitiesData.cols,
          y: props.gameData.latestProbabilitiesData.rows,
          hovertemplate:
            "~%{z:.0%} chance that the %{x} card is in %{y}<extra></extra>",
          type: "heatmap",
          zmin: 0,
          zmax: 1,
          colorbar: {
            nticks: 2,
            tickformat: ".0%",
          },
        },
      ]}
      layout={{
        xaxis: { tickangle: 90, dtick: 1 },
        yaxis: {
          autorange: "reversed",
        },
        title: {
          text: "Approximate Probabilities<br>of each rumor card being in each location",
        },
        font: {
          family: "IBM Plex Sans",
          color: "#808080",
        },
        plot_bgcolor: "rgba(0,0,0,0)",
        paper_bgcolor: "rgba(0,0,0,0)",
      }}
      config={{ displayModeBar: false, showAxisDragHandles: false }}
      style={{ width: "100%", height: "100%" }}
    />
  ) : (
    <div className={headingFont.className}>
      Approximate probabilities will display here when available.
    </div>
  );

  return (
    <>
      <div className="gameplay-messages">
        {props.gameData.messages.map((message, messageIndex) => (
          <div key={messageIndex}>{messageToComponent(message)}</div>
        ))}
        {props.solving && <p role="status">Solving&hellip;</p>}
        <div ref={messagesEndRef} />
      </div>
      <div className="gameplay-probabilities">{plot}</div>
    </>
  );
}

function messageToComponent(message: MessageType): JSX.Element {
  if (message.type === "plain_message") {
    return <p>{message.text}</p>;
  }
  if (message.type === "player_names_entry_request") {
    return (
      <>
        <p>{message.text}</p>
        <PlayerNamesEntryForm
          initialPlayerNames={message.response?.playerNames}
        />
      </>
    );
  }
  if (message.type === "banner") {
    return <h2 className={headingFont.className}>{message.text}</h2>;
  }
  if (message.type === "choice_entry_request") {
    return (
      <>
        <p>{message.text}</p>
        <ChoiceEntryForm
          options={message.options}
          optional={message.optional}
          initialChoice={message.response?.value}
        />
      </>
    );
  }
  if (message.type === "multi_choice_entry_request") {
    return (
      <>
        <p>{message.text}</p>
        <MultiChoiceEntryForm
          options={message.options}
          numSelections={message.numSelections}
          initialChoices={message.response?.values}
        />
      </>
    );
  }
  if (message.type === "boolean_statements") {
    return (
      <>
        <p>Solver knowledge added:</p>
        <div className={`boolean-statements ${monospaceFont.className}`}>
          {message.booleanStatements.map((statement, index) => (
            <div key={index}>{statement}</div>
          ))}
        </div>
      </>
    );
  }
  throw new Error();
}
