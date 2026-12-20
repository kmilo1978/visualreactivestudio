declare module 'butterchurn' {
  export type MilkVisualizer = {
    loadPreset(preset: object, transitionSeconds: number): void
    setRendererSize(width: number, height: number): void
    render(opts: {
      elapsedTime: number
      audioLevels: Record<'timeByteArray' | 'timeByteArrayL' | 'timeByteArrayR', Uint8Array>
    }): void
  }
  const butterchurn: {
    createVisualizer(context: AudioContext | null, canvas: HTMLCanvasElement,
      opts: Record<string, number>): MilkVisualizer
  }
  export default butterchurn
}
