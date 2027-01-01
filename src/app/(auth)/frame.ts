import type { ComponentType, ReactNode } from "react";

/** What the reader's card, the store's parcel tag and the staff pass all take, so a page that
 *  every section shares (forgot password, choose a new password) is drawn in each one's own
 *  card. */
export type SignInFrameProps = {
  title: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  /** A stamp across the top corner, like "Sent". */
  stamp?: string;
  /** Degrees; a card set down by hand sits a little askew. The staff pass hangs straight. */
  tilt?: number;
};

export type SignInFrame = ComponentType<SignInFrameProps>;
