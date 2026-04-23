import { CalculationResult, ConnectionLayout, PSUConnection, ReceiverCardConnection, ControllerConnection } from '../types';
import { PSU_SPECS } from '../constants';

export function computeConnectionLayout(result: CalculationResult): ConnectionLayout {
  const { cols, rows, totalModules, psuCount, psuWatts, receivingCardCount, receivingCardModel, lanPorts } = result;

  // Distribute modules across PSUs
  const psuList: PSUConnection[] = [];
  const modulesPerPsu = Math.ceil(totalModules / psuCount);

  let moduleIdx = 0;
  for (let i = 0; i < psuCount; i++) {
    const count = Math.min(modulesPerPsu, totalModules - moduleIdx);
    const startGlobalIdx = moduleIdx;
    const endGlobalIdx = moduleIdx + count - 1;
    const startCol = startGlobalIdx % cols;
    const startRow = Math.floor(startGlobalIdx / cols);
    const endCol = endGlobalIdx % cols;
    const endRow = Math.floor(endGlobalIdx / cols);
    psuList.push({
      id: i + 1,
      group: { startCol, endCol, startRow, endRow, moduleCount: count },
      watts: psuWatts,
    });
    moduleIdx += count;
  }

  // Distribute modules across Receiver Cards
  const receiverCardList: ReceiverCardConnection[] = [];
  const modulesPerRc = Math.ceil(totalModules / receivingCardCount);

  moduleIdx = 0;
  for (let i = 0; i < receivingCardCount; i++) {
    const count = Math.min(modulesPerRc, totalModules - moduleIdx);
    const startGlobalIdx = moduleIdx;
    const endGlobalIdx = moduleIdx + count - 1;
    const startCol = startGlobalIdx % cols;
    const startRow = Math.floor(startGlobalIdx / cols);
    const endCol = endGlobalIdx % cols;
    const endRow = Math.floor(endGlobalIdx / cols);
    receiverCardList.push({
      id: i + 1,
      group: { startCol, endCol, startRow, endRow, moduleCount: count },
      model: receivingCardModel,
    });
    moduleIdx += count;
  }

  // Distribute Receiver Cards across Controller LAN ports
  const controllerConnections: ControllerConnection[] = [];
  const rcPerPort = Math.ceil(receivingCardCount / lanPorts);

  let rcIdx = 0;
  for (let i = 0; i < lanPorts; i++) {
    const count = Math.min(rcPerPort, receivingCardCount - rcIdx);
    const rcIds: number[] = [];
    for (let j = 0; j < count; j++) {
      rcIds.push(rcIdx + j + 1);
    }
    controllerConnections.push({
      id: i + 1,
      lanPort: i + 1,
      rcIds,
    });
    rcIdx += count;
  }

  return { psuList, receiverCardList, controllerConnections };
}
