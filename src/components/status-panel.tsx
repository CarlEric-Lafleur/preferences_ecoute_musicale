interface StatusPanelPropsInterface {
  message: string;
}

export function StatusPanel(props: StatusPanelPropsInterface) {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-6 text-sm font-medium text-neutral-700">
      {props.message}
    </div>
  );
}
