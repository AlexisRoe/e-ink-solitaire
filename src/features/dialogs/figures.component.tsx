import { Description, Flex } from "e-ink-ui-lib";

/** Name and value of one figure. */
export type Figure = readonly [label: string, value: string | number];

/** Figures side by side, e.g. the result of a game. */
export function Figures({ figures }: { figures: readonly Figure[] }) {
  return (
    <Flex className="figures" data-testid="figures">
      {figures.map(([label, value]) => (
        <Description key={label} label={label} value={value} />
      ))}
    </Flex>
  );
}
