// Type stubs for packages that need to be installed.
// Run: npx expo install react-native-view-shot expo-sharing

declare module 'react-native-view-shot' {
  import { RefObject, Component } from 'react';
  import { ViewStyle } from 'react-native';

  interface CaptureOptions {
    format?: 'png' | 'jpg' | 'webm' | 'raw';
    quality?: number;
    result?: 'tmpfile' | 'base64' | 'zip-base64' | 'data-uri';
    snapshotContentContainer?: boolean;
    width?: number;
    height?: number;
  }

  export function captureRef(
    view: RefObject<Component> | number,
    options?: CaptureOptions
  ): Promise<string>;

  export function captureScreen(options?: CaptureOptions): Promise<string>;

  interface ViewShotProps {
    style?: ViewStyle;
    options?: CaptureOptions;
    children?: React.ReactNode;
  }

  export default class ViewShot extends Component<ViewShotProps> {}
}

declare module 'expo-sharing' {
  export function shareAsync(
    url: string,
    options?: { mimeType?: string; dialogTitle?: string; UTI?: string }
  ): Promise<void>;
  export function isAvailableAsync(): Promise<boolean>;
}
