import React, { useEffect } from "react";
import Toast from "react-native-toast-message";

const animationConfig = {
  type: "timing",
  duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? 0
    : 240,
};
let current;
export function notifyError(message, title = "Não foi possível concluir") {
  if (current === message) return;
  current = message;
  Toast.show({
    type: "error",
    text1: title,
    text2: message,
    onHide: () => {
      if (current === message) current = undefined;
    },
  });
}

const config = {
  error: ({ text1, text2, hide, isVisible }) => (
    <div
      className="errorToast"
      aria-hidden={!isVisible}
      role={isVisible ? "alert" : undefined}
    >
      <i aria-hidden="true">!</i>
      <div>
        <b>{text1}</b>
        {text2}
      </div>
      <button
        type="button"
        aria-label="Fechar notificação"
        onClick={hide}
        disabled={!isVisible}
      >
        ×
      </button>
    </div>
  ),
};

export default function Notifications() {
  useEffect(
    () => () => {
      current = undefined;
    },
    [],
  );
  return (
    <div className="toastLayer">
      <Toast
        config={config}
        type="error"
        topOffset={14}
        visibilityTime={5500}
        swipeable={false}
        animationConfig={animationConfig}
      />
    </div>
  );
}

export class GameBoundary extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    notifyError(
      "Recarregue a página para tentar novamente.",
      "Erro na interface",
    );
  }
  render() {
    if (this.state.failed)
      return (
        <main>
          <h2>Não foi possível exibir o jogo.</h2>
          <button onClick={() => location.reload()}>Recarregar página</button>
        </main>
      );
    return this.props.children;
  }
}
