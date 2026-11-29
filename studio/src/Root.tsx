import { Composition } from "remotion";
import { Demo } from "./Demo";
import { VirtualMemory } from "./VirtualMemory";
import { CartoonScene } from "./CartoonScene";
import { EgyptShort } from "./EgyptShort";
import { FastApiShort } from "./FastApiShort";
import { RaceConditionShort, RACE_TOTAL } from "./RaceConditionShort";
import { InstinctThumb } from "./InstinctThumb";

export const Root: React.FC = () => (
  <>
  <Composition
    id="Demo"
    component={Demo}
    durationInFrames={150}
    fps={30}
    width={1920}
    height={1080}
  />
  <Composition
    id="VirtualMemory"
    component={VirtualMemory}
    durationInFrames={300}
    fps={30}
    width={1920}
    height={1080}
  />
  <Composition
    id="Cartoon"
    component={CartoonScene}
    durationInFrames={300}
    fps={30}
    width={1920}
    height={1080}
  />
  <Composition
    id="EgyptShort"
    component={EgyptShort}
    durationInFrames={300}
    fps={30}
    width={1080}
    height={1920}
  />
  <Composition
    id="FastApiShort"
    component={FastApiShort}
    durationInFrames={450}
    fps={30}
    width={1080}
    height={1920}
  />
  <Composition
    id="RaceCondition"
    component={RaceConditionShort}
    durationInFrames={RACE_TOTAL}
    fps={30}
    width={1080}
    height={1920}
  />
  <Composition
    id="InstinctThumb"
    component={InstinctThumb}
    durationInFrames={1}
    fps={30}
    width={1280}
    height={720}
  />
  </>
);
