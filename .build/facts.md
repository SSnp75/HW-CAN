CAN BUS FACTS SHEET. Verified reference values; hedge anything not listed here.

## History
- Bosch began CAN development in 1983 (commonly cited).
- Bosch published CAN 2.0 (parts A and B) in 1991.
- Mercedes-Benz first used CAN in production in 1992 (commonly cited; W140 S-Class).
- Early CAN controllers: Intel 82526, Intel 82527, Philips 82C200 (hedge details).

## Standards
- CAN 2.0A: 11-bit identifiers. CAN 2.0B: 29-bit identifiers.
- Bosch CAN FD specification 1.0 (2012).
- ISO 11898-1:2015: data link layer, includes CAN FD.
- ISO 11898-2:2016: high-speed physical layer.
- ISO 11898-3:2006: low-speed fault-tolerant physical layer.
- ISO 11898-4:2004: time-triggered CAN (TTCAN).
- ISO 11898-5:2007: high-speed physical layer with low-power mode.
- ISO 16845 series: conformance test plans (verify part numbers).
- ISO 15765-2: ISO-TP transport protocol.
- ISO 14229-1: UDS (Unified Diagnostic Services).
- ISO 11783: ISOBUS (based on J1939).
- ISO 17458: FlexRay.
- ISO 17987: LIN.
- CiA 301: CANopen application layer.
- CiA 303-1: cabling and connectors.
- CiA 401: I/O device profile.
- CiA 402: drive profile.
- CiA 610 series: CAN XL (hedge).
- SAE J1939-21: data link. SAE J1939-71: application layer. SAE J1939-81: network management and address claim.
- IEC 61162-3 and NMEA 2000: marine networks.
- ODVA DeviceNet.
- AUTOSAR specifications: CAN Driver, CAN Interface, COM, CanTp, SecOC.

## Bus length vs bit rate
Values follow CiA 301 and ISO guidance. They depend on cable and transceiver.

| Bit rate | Approximate maximum bus length |
|---|---|
| 1 Mbit/s | about 25 m (some sources give 40 m) |
| 800 kbit/s | 50 m |
| 500 kbit/s | 100 m |
| 250 kbit/s | 250 m |
| 125 kbit/s | 500 m |
| 50 kbit/s | 1000 m |
| 20 kbit/s | 2500 m |
| 10 kbit/s | 5000 m |

- Stubs must be very short at high rates. At 1 Mbit/s, about 0.3 m or less (hedge).
- Classic transceivers have unit load 1 (about 32 nodes). Many newer transceivers have unit load 1/8 (about 256 nodes) (hedge).

## Physical layer levels (ISO 11898-2)
- Recessive: CANH and CANL both about 2.5 V (differential about 0 V).
- Dominant: CANH about 3.5 V, CANL about 1.5 V (differential about 2 V).
- Minimum dominant differential voltage: 1.5 V.
- Common-mode range: roughly -2 V to +7 V (check the transceiver datasheet).
- Termination: 120 ohm at each physical end. With both ends terminated, measured resistance between CANH and CANL is about 60 ohm.

## Arbitration
- Dominant = logic 0. Recessive = logic 1. The bus behaves as a wired AND.
- The lower identifier value wins arbitration.

## Frame bit fields
- Standard frame: SOF 1, ID 11, RTR 1, IDE 1, r0 1, DLC 4, data 0 to 64 bits (classic CAN: 0 to 8 bytes), CRC 15, CRC delimiter 1, ACK slot 1, ACK delimiter 1, EOF 7, intermission 3.
- Extended frame: SOF 1, ID-A 11, SRR 1, IDE 1, ID-B 18, RTR 1, r1 1, r0 1, DLC 4, data, CRC 15, then the same trailing fields.
- Stuffed region: SOF through the end of the CRC sequence.
- Stuffable bits with no data: 34 (standard), 54 (extended).
- Fixed trailing bits: 13 (CRC delimiter, ACK slot, ACK delimiter, EOF 7, intermission 3).

## Worst-case frame length (Tindell, Hansson, Wellings, 1994)
- Formula: C = g + 8s + 13 + floor((g + 8s - 1) / 4) bits, where g = 34 (standard) or 54 (extended), and s = data bytes.
- Standard, 8 bytes: 135 bits. Extended, 8 bytes: 160 bits.
- 135 bits at 500 kbit/s = 270 microseconds.

## Bit stuffing
- After 5 consecutive identical bits, the transmitter inserts one bit of the opposite value.
- Stuffing applies from SOF through the end of the CRC sequence. The stuff bit starts the next run.
- Six consecutive identical bits in the stuffed region is a stuff error.
- The CRC delimiter, ACK field and EOF are not stuffed.

## CRC-15
- Polynomial 0x4599 (x^15 + x^14 + x^10 + x^8 + x^7 + x^4 + x^3 + 1). Initial value 0.
- Computed MSB first over the unstuffed bits from SOF to the end of the data field.
- Algorithm: crcnxt = bit XOR ((crc >> 14) AND 1); crc = (crc << 1) AND 0x7FFF; if crcnxt is set, crc = crc XOR 0x4599.
- Emit the 15 CRC bits MSB first.
- The polynomial has an even number of terms, so it detects all odd-count bit errors and all bursts up to 15 bits.
- CAN FD: CRC-17 polynomial 0x1685B for data up to 16 bytes. CRC-21 polynomial 0x302899 for data over 16 bytes (initial value: hedge).
- CAN FD inserts fixed stuff bits before the CRC field and after every 4 stuff bits within it (hedge).

## Error counters and states
- Transmit error: TEC +8. Receive error: REC +1.
- Successful transmit: TEC -1. Successful receive: REC -1 (special rules apply when REC is above 127).
- Error-passive when TEC or REC is above 127.
- Bus-off when TEC is above 255.
- Recovery: after 128 occurrences of 11 consecutive recessive bits, the counters reset (exact rules: hedge; cite ISO 11898-1).
- Active error flag: 6 dominant bits. Passive error flag: 6 recessive bits. Error delimiter: 8 recessive bits. Overload flag: 6 dominant bits (exact rules: hedge; cite ISO 11898-1).

## Bit timing
- tq = BRP / f_CAN_clock (controller specific).
- Sync_Seg = 1 tq.
- Total tq per bit = 1 + Prop_Seg + Phase_Seg1 + Phase_Seg2.
- Bit rate = f_clk / (BRP x total tq).
- Sample point = (1 + Prop_Seg + Phase_Seg1) / total tq.
- Typical sample point: 75 to 87.5 percent.
- SJW <= min(Phase_Seg1, Phase_Seg2).
- Controller registers often store values minus one (for example STM32 bxCAN; hedge).

## Worked reference: 500 kbit/s, 16 tq
- Bit time = 1 / 500 kbit/s = 2 us.
- tq = 2 us / 16 = 125 ns (8 MHz clock, BRP 1).
- Sync_Seg 1, Prop_Seg 5, Phase_Seg1 8. Sample point after 14 tq = 87.5 percent.
- Phase_Seg2 2. SJW up to 2.

## Oscillator tolerance (commonly quoted approximation; hedge)
- df_max = min(Phase_Seg1, Phase_Seg2) / (2 x (13 x bit_time_tq - Phase_Seg2)).
- For 500 kbit/s, 16 tq, Phase_Seg1 8, Phase_Seg2 2: about 0.5 percent.

## Connectors
- DB9 (CiA 303-1): pin 2 CAN_L, pin 3 CAN_GND, pin 7 CAN_H, pin 9 CAN_V+ (optional).
- OBD-II (SAE J1962): pin 6 CAN_H, pin 14 CAN_L, pin 4 chassis ground, pin 5 signal ground, pin 16 battery positive.
- OBD CAN is usually 500 kbit/s with 11-bit identifiers (ISO 15765-4).
- Functional request ID 0x7DF. Responses 0x7E8 to 0x7EF.

## CANopen (CiA 301 predefined connection set, node n = 1 to 127)
- NMT 0x000. SYNC 0x080. EMCY 0x080 + n. TIME 0x100.
- TPDO1 0x180 + n. RPDO1 0x200 + n. TPDO2 0x280 + n. RPDO2 0x300 + n.
- TPDO3 0x380 + n. RPDO3 0x400 + n. TPDO4 0x480 + n. RPDO4 0x500 + n.
- SDO response 0x580 + n. SDO request 0x600 + n.
- Heartbeat / node guarding 0x700 + n.
- These are defaults and can be changed.

## SAE J1939
- Bit rate: 250 kbit/s.
- 29-bit identifier: 3-bit priority, reserved bit, data page, PDU format (PF), PDU specific (PS), source address.
- PF below 240: PDU1 (PS is the destination address). PF 240 or above: PDU2 (PS is a group extension).
- Single frame: up to 8 bytes.
- Transport Protocol (TP): up to 1785 bytes (255 x 7).
- Extended Transport Protocol (ETP): up to 16,777,215 bytes (hedge).
- PGNs: TP.CM 0xEC00. TP.DT 0xEB00. Request 0xEA00. Address claimed 0xEE00.

## ISO-TP (ISO 15765-2, classic CAN)
- Single frame: up to 7 bytes, PCI type 0.
- First frame: 12-bit length, up to 4095 bytes, PCI type 1. Extended 32-bit length for larger payloads.
- Consecutive frame: PCI type 2, 4-bit sequence number wrapping from 0 to F.
- Flow control: PCI type 3. Status CTS 0, WAIT 1, OVFLW 2. Block size and STmin (layout: hedge).

## UDS (ISO 14229-1)
- Request: service ID (SID). Positive response: SID + 0x40. Negative response: 0x7F, requested SID, negative response code (NRC).
- Services: 0x10 DiagnosticSessionControl, 0x11 ECUReset, 0x14 ClearDiagnosticInformation, 0x19 ReadDTCInformation, 0x22 ReadDataByIdentifier, 0x27 SecurityAccess, 0x2E WriteDataByIdentifier, 0x31 RoutineControl, 0x34 RequestDownload, 0x36 TransferData, 0x37 RequestTransferExit, 0x3E TesterPresent, 0x85 ControlDTCSetting.
- NRCs: 0x12 subFunctionNotSupported, 0x13 incorrectMessageLengthOrInvalidFormat, 0x22 conditionsNotCorrect, 0x31 requestOutOfRange, 0x33 securityAccessDenied, 0x35 invalidKey, 0x78 requestCorrectlyReceivedResponsePending.

## CAN FD
- Data field up to 64 bytes.
- DLC 0 to 8 maps to 0 to 8 bytes. DLC 9 to 15 maps to 12, 16, 20, 24, 32, 48, 64 bytes.
- Arbitration and control fields run at the nominal bit rate. The data phase runs at the data bit rate, signalled by BRS.
- Common data-phase rates: 2, 4, 5 or 8 Mbit/s (device dependent).
- Transceiver loop delay limits the data rate. Check the datasheet.
- FDF bit marks FD frames. ESI flags an error-passive transmitter.

## CAN XL
- Payload 1 to 2048 bytes (hedge).
- Data phase up to about 10 Mbit/s (hedge; CiA 610 series).
- Coexists with CAN and CAN FD on one network (hedge).

## AUTOSAR components
- COM: signal to PDU packing.
- PDU Router: routes PDUs between buses.
- CanIf: abstracts the CAN controllers.
- CanDrv: hardware driver.
- CanTp: ISO-TP.
- SecOC: MAC and freshness per PDU.

## Other networks
- TTCAN (ISO 11898-4): time-triggered, with a time master and reference messages.
- FlexRay (ISO 17458): up to 10 Mbit/s, two channels, TDMA static and dynamic segments.
- LIN (ISO 17987): single wire, up to 20 kbit/s, master-slave.
- Automotive Ethernet: IEEE 802.3 (100BASE-T1, 1000BASE-T1) (hedge).

## SocketCAN (Linux)
- Set up interface: sudo ip link set can0 up type can bitrate 500000
- Monitor traffic: candump can0
- Send a frame: cansend can0 123#DEADBEEF
- python-can 4.x: interface='socketcan'. Older versions: bustype=.
