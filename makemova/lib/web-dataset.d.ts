// react-native-web renders `dataSet` as data-* attributes; lib/global.css hooks its CSS motions onto data-mm.
import 'react-native';

declare module 'react-native' {
  interface ViewProps {
    dataSet?: Record<string, string>;
  }
}
