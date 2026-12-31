const samplesPerSegment = 24000 * 5;

class MeetingPcmProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.resetSegment();
    this.stopped = false;
    this.port.onmessage = ({ data }) => {
      if (data === "flush") {
        this.sendSegment();
        this.stopped = true;
        this.port.postMessage({ type: "finished" });
      }
    };
  }

  resetSegment() {
    this.segment = new DataView(new ArrayBuffer(samplesPerSegment * 2));
    this.samples = 0;
  }

  sendSegment() {
    if (this.samples === 0) return;

    const data = this.samples === samplesPerSegment
      ? this.segment.buffer
      : this.segment.buffer.slice(0, this.samples * 2);
    this.resetSegment();
    this.port.postMessage({ type: "segment", data }, [data]);
  }

  process(inputs) {
    if (this.stopped) return false;

    const mono = inputs[0]?.[0];
    if (!mono) return true;

    for (const sample of mono) {
      const clamped = Math.max(-1, Math.min(1, sample));
      const signed = clamped < 0 ? clamped * 32768 : clamped * 32767;
      this.segment.setInt16(this.samples * 2, Math.round(signed), true);
      this.samples += 1;

      if (this.samples === samplesPerSegment) this.sendSegment();
    }
    return true;
  }
}

registerProcessor("meeting-pcm", MeetingPcmProcessor);
