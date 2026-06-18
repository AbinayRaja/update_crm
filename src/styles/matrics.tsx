import { Dimensions } from "react-native";

const {height,width} = Dimensions.get('window')

const baseHeight = height
const baseWidth = width

const horizontalScale = (size:any)=> (size/baseWidth)
const verticalScale = (size:any) => (size/baseHeight)

// export {horizontalScale,verticalScale}