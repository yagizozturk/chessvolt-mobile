import { SandboxGameScreen } from "@/features/sandbox/components/sandbox-game-screen";

// Sadece geliştirme modunda açılır (root layout'ta __DEV__ guard'ı).
export default function SandboxScreen() {
  return <SandboxGameScreen />;
}
