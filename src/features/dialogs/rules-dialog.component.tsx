import type { ReactNode } from "react";
import { MODE_NAMES } from "@/engine/options.constants";
import type { GameMode } from "@/engine/options.types";
import { Modal } from "./modal.component";

/** Rules per game. */
const RULES: Readonly<Record<GameMode, ReactNode>> = {
  classic: (
    <>
      <p>
        <b>Goal:</b> build all four suits on the foundations at the top right, each from ace to
        king.
      </p>
      <ul>
        <li>
          In the seven columns, cards go down by one and alternate between black (solid) and red
          (outlined) suits: a red 6 goes on a black 7.
        </li>
        <li>Any open part of a column moves together. Only a king goes to an empty column.</li>
        <li>A face-down card is turned up as soon as nothing covers it.</li>
        <li>
          Tap the stock to turn one or three cards onto the waste. Its top card can be played. When
          the stock is empty, tap it to turn the waste over, as often as the settings allow.
        </li>
        <li>The top card of a foundation may go back to a column.</li>
      </ul>
      <h3>Points</h3>
      <p>
        To a foundation +10, from the waste to a column +5, turning up a card +5, back from a
        foundation −15. Each new pass costs 100 points when turning one card; when turning three, 20
        points from the fourth pass on. The score never falls below 0.
      </p>
    </>
  ),
  spider: (
    <>
      <p>
        <b>Goal:</b> build eight complete runs from king down to ace in one suit. A complete run
        leaves the table by itself.
      </p>
      <ul>
        <li>The game uses two decks (104 cards) with one, two or four suits.</li>
        <li>
          A card goes on any card that is one higher, whatever the suit. Several cards move together
          only if they follow each other in the same suit.
        </li>
        <li>Any card or run may go to an empty column.</li>
        <li>
          Tap the stock to deal one more card onto every column; this is possible five times. No
          column may be empty then, unless the settings allow it or fewer than ten cards are left in
          the columns.
        </li>
      </ul>
      <h3>Points</h3>
      <p>
        You start with 500 points. Every move and every dealt row costs 1, a complete run gives 100.
      </p>
    </>
  ),
  freecell: (
    <>
      <p>
        <b>Goal:</b> build all four suits on the foundations at the top right, each from ace to
        king.
      </p>
      <ul>
        <li>All cards are open from the start. Almost every deal can be solved.</li>
        <li>
          In the eight columns, cards go down by one and alternate between black (solid) and red
          (outlined) suits.
        </li>
        <li>Each free cell at the top left holds one card of any kind.</li>
        <li>Any card may go to an empty column.</li>
        <li>
          Several cards in sequence move together if there is room to move them one by one: free
          cells left plus one, doubled for every other empty column.
        </li>
        <li>Cards on the foundations stay there.</li>
      </ul>
      <p>
        Every deal has a number, the same as in Windows. Enter one in the settings to play that
        deal.
      </p>
    </>
  ),
};

/** Props of {@link RulesDialog}. */
interface RulesDialogProps {
  /** Game to explain. */
  mode: GameMode;
  /** Closes the dialog. */
  onClose: () => void;
}

/** Rules of one game and how to play it in this app. */
export function RulesDialog({ mode, onClose }: RulesDialogProps) {
  return (
    <Modal title={`${MODE_NAMES[mode]}: rules`} onClose={onClose} wide list>
      <div className="scroll">
        {RULES[mode]}
        <h3>Playing here</h3>
        <p>
          Tap a card to select it, together with the cards on top of it. Dashed frames show where it
          can go; tap one of them to move.{" "}
          {mode !== "spider" && "Tap a selected single card again to send it to its foundation. "}
          Hint marks one card you could move, by inverting it. Undo takes back one move after the
          other, including its points.
        </p>
      </div>
      <div className="row">
        <button type="button" className="pri" onClick={onClose}>
          Close
        </button>
      </div>
    </Modal>
  );
}
