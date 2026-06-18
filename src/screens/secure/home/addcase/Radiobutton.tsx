// import { element } from 'prop-types'
import React from 'react'
import { Image, PixelRatio, Pressable, StyleSheet, Text, View, } from 'react-native'


export default function RadioButton({
  borderColor,
  color = 'green',
  containerStyle,
  description,
  descriptionStyle,
  disabled = false,
  id,
  label,
  value,
  labelStyle = { margin: 5 },
//   element,
  image,
  layout = 'row',
  onPress,
  selected = false,
  size = 24,
}: any) {
  const borderWidth = PixelRatio.roundToNearestPixel(size * 0.1)
  const sizeHalf = PixelRatio.roundToNearestPixel(size * 0.5)
  const sizeFull = PixelRatio.roundToNearestPixel(size)
  let orientation: any = {
    flexDirection: 'row',
  }
  let padding:any = {paddingRight:5}
  let margin: any = { marginLeft: 0 }
  let elementMargin: any = { marginLeft: 0 }
  if (layout === 'column') {
    orientation = { alignItems: 'center' }
    margin = { marginTop: 20 }
  }

  function handlePress() {
    if (disabled) {
      return null
    }
    if (onPress) {
      onPress(id, value)
    }
  }
  return (
    <>
      <Pressable
        onPress={handlePress}
        style={[
          styles.container,
          orientation,
          { opacity: disabled ? 0.2 : 1 },
          containerStyle,
        ]}
      >
        <View
          style={{
            flexDirection: 'row',
            flex: 1,
            alignItems: 'center',
          }}
        >
          {/* {Boolean(element) && (
            <View style={[elementMargin, labelStyle]}>{element}</View>
          )} */}
          {Boolean(image) && (
            <View style={{height:25,width:25,marginRight:20}}>
            <Image style={{height:'100%',width:'100%'}} source={{ uri: image }}
            />
            </View>

          )}
          {Boolean(label) && <Text style={[margin, labelStyle,{color:'black'}]}>{label}</Text>}
        </View>
        <View
          style={[
            styles.border,
            {
              borderColor: borderColor || color,
              borderWidth,
              width: sizeFull,
              height: sizeFull,
              borderRadius: sizeHalf,
            },
          ]}
        >
          {selected && (
            <View
              style={{
                backgroundColor: color,
                width: sizeHalf,
                height: sizeHalf,
                borderRadius: sizeHalf,
              }}
            />
          )}
        </View>
      </Pressable>
      {Boolean(description) && (
        <Text style={[margin, descriptionStyle]}>{description}</Text>
      )}
    </>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 10,
    marginVertical: 5,
  },
  border: {
    justifyContent: 'center',
    alignItems: 'center',
  },
})