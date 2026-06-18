import { StyleSheet } from 'react-native';


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  listItem: {
    flexDirection: 'row',
    paddingVertical: 20,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'gray',
    alignItems: 'center',
  },

  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#DE5D83',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 20,
  },
  croInfo: {
    flex: 1,
    paddingHorizontal: 10,
  },
  croText: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  dropdownButton: {
    backgroundColor: '#fff',
    height: 40,
    borderRadius: 8,
    borderColor: 'lightgreen',
    borderWidth: 1,


  },
  dropdownButton1: {
    backgroundColor: 'lightgray',
    height: 40,
    borderRadius: 8,
    borderColor: 'lightgreen',
    borderWidth: 1,


  },
  dropdown: {
    backgroundColor: '#fff',
    borderRadius: 8,
    borderColor: '#000',
    borderWidth: 1,

  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',

  },
  statusTag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 12,
    marginTop: 4,
  },

  statusTagText: {
    fontSize: 9,
    fontWeight: '400',
  },

  dropdownText: {
    color: '#000',
    paddingLeft: 7,
    fontSize: 14,
    fontWeight: '500',
  },
  switchContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  switchLabel: {
    // fontSize: 12,
    fontWeight: '500',
    marginBottom: 5,
  },
  switch: {
    transform: [{ scaleX: 1.3 }, { scaleY: 1.2 }],
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    color: 'red',
    padding: 20,
    textAlign: 'center',
  },
});

export default styles;
