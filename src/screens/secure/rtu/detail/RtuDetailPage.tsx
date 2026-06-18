import React, {useState, useEffect} from 'react';
import {Container, Root, View, Icon, Text, Button} from 'native-base';
import {GiftedChat, Actions, Send} from 'react-native-gifted-chat';
import {
  KeyboardAvoidingView,
  ActivityIndicator,
  ToastAndroid,
  TouchableOpacity,
  Platform,
  Modal,
  Image,
  Linking,
  PermissionsAndroid,
  BackHandler,
  TextInput,
  ScrollView,
} from 'react-native';
import ImagePicker from 'react-native-image-crop-picker';
import 'react-native-get-random-values';
import {uuid} from 'uuidv4';
import RenderVideo from '../../../../components/Chat/RenderVideo';
import {
  RenderAudio,
  renderInputToolbar,
  renderBubble,
} from '../../../../components/Chat/RenderBubble';
import renderCustomView from '../../../../components/Chat/RenderCustomView';
import {
  rtuClose,
  rtuReadMessageConversation,
  sendMessage,
  sendSmsToUser,
} from '../list/Rtu.actions';
import {documentUpload, getDocumentPicker} from '../../../../lib/docUpload';
import {isValidFileSize} from '../../../../lib/fileUploadSize';
import styles from './StyleSheet';
import styles1 from '../../home/chat/StyleSheet';
import {Color} from '../../../../styles';
import {
  MESSAGES,
  ADMIN_ICON_URL,
  PROFESSOR_ICON_URL,
  RECORD_OPTIONS,
  RTU_DELIVERY_MESSAGE,
  COURIER_TRACKING_URL,
} from '../../../../constants/constant';
import {Navigation} from 'react-native-navigation';
import {ComponentIds} from '../../../../constants';
import TrackPlayer from 'react-native-track-player';
import EvilIcon from 'react-native-vector-icons/EvilIcons';
import AlertMessage from '../../../../components/AlertMessage';
import {connect} from 'react-redux';
import RenderAudioRecord from '../../../../components/Chat/RenderAudioRecord';
// import {AudioRecorder, AudioUtils} from 'react-native-audio';
import mic from '../../../../assets/mic.png';
import moment from 'moment';
import {TrackScreen, TrackEvent} from '../../../../lib/analytics';
import ImageViewer from 'react-native-image-zoom-viewer';
import Ionicons from 'react-native-vector-icons/MaterialCommunityIcons';
// import BarcodeScanner from 'react-native-scan-barcode';
import DialogInput from '../../../../components/DialogInput';
import {UpdateRtuMessageCount} from '../../../../redux/actions/Rtu/UpdateRtuMessageCount';
import {postfollowup, sendingComment} from '../../home/chat/Chat.action';
import DatePicker from 'react-native-date-picker';

const RtuDetailPage = (props: any) => {
  const {RtuDetail} = props;
  const [messages, setMessages] = useState([...RtuDetail.messages]);
  const [isMediaLoading, setIsMediaLoading] = useState(false);
  const [toolbarVisible, setToolbarVisible] = useState(false);
  const bottomRef: any = React.createRef();
  const [startAudio, setStartAudio] = useState(false);
  const [comments, setComments] = useState<any>(RtuDetail.cro_comments);
  // const [audioPath, setAudioPath] = useState(
  //   `${AudioUtils.DocumentDirectoryPath}/${new Date().getTime()}.ogg`,
  // );
  const [iscomment, setIscomments] = useState(false);
  const [isfollowup, setIsfollowup] = useState(false);
  const [hasPermission, setHasPermission] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [currentTime, setCurrentTime] = useState(0.0);
  const [showImageViewer, setShowImageViewer] = useState(false);
  const [showBarCode, setshowBarCode] = useState(false);
  const [trackingmodalVisible, settrackingmodalVisible] = useState(false);
  const [date, setDate] = useState<any>('');
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<any>();
  const [imageUrl, setImageUrl] = useState([]);
  const [modalVisible1, setModalVisible1] = useState(false);
  const [inputValue, setInputValue] = useState<any>('');

  useEffect(() => {
    TrackScreen('Rtu Detail');
    const backAction = () => {
      Navigation.popTo(ComponentIds.RtuList);
      return true;
    };

    const listener = {
      componentDidAppear: () => {
        BackHandler.addEventListener('hardwareBackPress', backAction);
      },
      componentDidDisappear: () => {
        BackHandler.removeEventListener('hardwareBackPress', backAction);
      },
    };

    const unsubscribe = Navigation.events().registerComponentListener(
      listener,
      props.componentId,
    );

    if (RtuDetail.unread_message_count > 0) {
      rtuReadMessageConversation(RtuDetail.id);
      props.dispatch(UpdateRtuMessageCount(RtuDetail.id));
    }

    if (
      RtuDetail.message_type === MESSAGES.caseClosed ||
      RtuDetail.message_type === 'RTU Completed'
    ) {
      setToolbarVisible(true);
    }

    checkPermission().then(async (isPermission: any) => {
      setHasPermission(isPermission);
      if (!isPermission) {
        return;
      }
    });

    scrollToBottom();

    Promise.all([Ionicons.getImageSource('barcode-scan', 22, 'white')]).then(
      values => {
        const generalOptions = [
          {
            id: ComponentIds.closeRtu,
            text: 'Close Rtu',
            color: Color.darkColor,
            showAsAction: 'never',
          },
          {
            id: ComponentIds.trackingCode,
            text: 'Send Tracking Code',
            color: Color.darkColor,
            showAsAction: 'never',
          },
          {
            id: ComponentIds.dialler,
            text: 'Call',
            color: Color.darkColor,
            showAsAction: 'never',
          },
          {
            id: ComponentIds.barcodescan,
            icon: values[0],
            color: Color.secondaryText,
            showAsAction: 'always',
          },
          //   {
          //     id:ComponentIds.CommentType,
          //     text: 'Add Comment',
          //     color: Color.darkColor,
          //     showAsAction: 'never',
          //  }
        ];
        if (
          props.RtuDetail.message_type !== 'RTU Completed' &&
          props.RtuDetail.message_type !== 'Case Closed' &&
          props.authData.data.role === 'Admin'
        ) {
          Navigation.mergeOptions(props.componentId, {
            topBar: {
              rightButtons: generalOptions,
            },
          });
        } else {
          const croOptions = [
            {
              id: ComponentIds.closeRtu,
              text: 'Close Rtu',
              color: Color.darkColor,
              showAsAction: 'never',
            },
            {
              id: ComponentIds.trackingCode,
              text: 'Send Tracking Code',
              color: Color.darkColor,
              showAsAction: 'never',
            },
            {
              id: ComponentIds.dialler,
              text: 'Call',
              color: Color.darkColor,
              showAsAction: 'never',
            },
            {
              id: ComponentIds.barcodescan,
              icon: values[0],
              color: Color.secondaryText,
              showAsAction: 'always',
            },
            {
              id: ComponentIds.CommentType,
              text: 'Add Comment',
              color: Color.darkColor,
              showAsAction: 'never',
            },
          ];

          Navigation.mergeOptions(props.componentId, {
            topBar: {
              rightButtons: croOptions,
            },
          });
        }
      },
    );

    const navigationButtonEventListener =
      Navigation.events().registerNavigationButtonPressedListener(
        ({buttonId}) => {
          switch (buttonId) {
            case ComponentIds.closeRtu:
              if (RtuDetail.message_type === MESSAGES.caseClosed) {
                ToastAndroid.show(MESSAGES.rtuClosed, ToastAndroid.BOTTOM);
              } else {
                AlertMessage({
                  title: 'Rtu close',
                  message: 'Do you want to close RTU?',
                  onPress: () => closeRtu(),
                });
              }
              break;
            case ComponentIds.barcodescan:
              // openBarcodeScanner();
              break;
            case ComponentIds.dialler:
              callFarmer();
              break;
            case ComponentIds.trackingCode:
              openTrackingModal();
              break;

            case ComponentIds.CommentType:
              setModalVisible1(true);
              break;
          }
        },
      );
    return () => {
      stopPlayer();
      navigationButtonEventListener.remove();
      unsubscribe.remove();
    };
  }, []);

  const checkPermission = () => {
    if (Platform.OS !== 'android') {
      return Promise.resolve(true);
    }
    return PermissionsAndroid.requestMultiple([
      PermissionsAndroid.PERMISSIONS.CAMERA,
      PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
    ]).then((result: any) => {
      return result === true;
    });
  };

  const stopPlayer = async () => {
    await TrackPlayer.stop();
  };

  const onSend = (message: any) => {
    const updateMessage = GiftedChat.append(message, messages);
    setMessages(updateMessage);
    sendMessage(RtuDetail.id, message);
    setIsMediaLoading(false);
  };

  const getMessageObject = (content: string, uri: any, fileName: any) => {
    const msg = {
      _id: uuid(),
      createdAt: new Date(),
      user: {
        _id: props.authData.data.id,
        name: props.authData.data.role,
        avatar:
          props.authData.data.role === 'Admin'
            ? ADMIN_ICON_URL
            : PROFESSOR_ICON_URL,
      },
      [content]: uri,
    };
    if (content === 'doc') {
      msg.fileName = fileName;
    }
    return [msg];
  };

  const renderAudio = (audioProps: any) => {
    return <RenderAudio {...audioProps} mobileNo={RtuDetail.mobile_no} />;
  };

  const renderSend = (senProps: any) => {
    if (!senProps.text.trim() && !isMediaLoading) {
      return (
        <RenderAudioRecord
          handleAudio={handleAudioPress}
          startAudio={startAudio}
        />
      );
    } else {
      return (
        <Send {...senProps}>
          <View style={styles.sendingContainer}>
            <Icon name="md-send" type="Ionicons" color={Color.primary} />
          </View>
        </Send>
      );
    }
  };

  const imageOrVideoPicker = () => {
    TrackEvent('image_video_picker_clicked', {
      conversation_id: RtuDetail.id,
    });
    ImagePicker.openPicker({})
      .then((result: any) => {
        if (isValidFileSize(result.size)) {
          const isVideo = result.mime.startsWith('video');
          if (isVideo) {
            AlertMessage({
              title: 'Send Video',
              message: 'Would you like to send this video?',
              onPress: () => sendSelectedImage(result),
            });
          } else {
            AlertMessage({
              title: 'Send Image',
              message: 'Would you like to send this image?',
              onPress: () => sendSelectedImage(result),
            });
          }
        } else {
          ToastAndroid.show(MESSAGES.fileSizeValidation, ToastAndroid.BOTTOM);
        }
      })
      .catch(() => {
        return null;
      });
  };

  const sendSelectedImage = (result: any) => {
    setIsMediaLoading(true);
    documentUpload(result, 'aws')
      .then((uri: any) => {
        const isVideo = result.mime.startsWith('video');
        const content = isVideo ? 'video' : 'image';
        const msg = getMessageObject(content, uri, null);
        onSend(msg);
      })
      .catch(() => {
        setIsMediaLoading(false);
      });
  };

  const documentPicker = async () => {
    try {
      TrackEvent('document_picker_clicked', {
        conversation_id: RtuDetail.id,
      });
      const doc: any = await getDocumentPicker();
      if (isValidFileSize(doc.size)) {
        AlertMessage({
          title: 'Send Attachment',
          message: 'Would you like to send this attachment?',
          onPress: () => sendSelectedDocument(doc),
        });
      } else {
        ToastAndroid.show(MESSAGES.fileSizeValidation, ToastAndroid.BOTTOM);
      }
    } catch (error) {
      setIsMediaLoading(false);
      if (error === 'cancelled') {
        return null;
      } else {
        return null;
      }
    }
  };

  const sendSelectedDocument = (doc: any) => {
    setIsMediaLoading(true);
    documentUpload(doc, 'aws')
      .then((uri: any) => {
        const isImage = doc.mime.startsWith('image');
        const content = isImage ? 'image' : 'doc';
        const msg = getMessageObject(content, uri, null);
        onSend(msg);
      })
      .catch(() => {
        setIsMediaLoading(false);
      });
  };

  const renderActions = (params: any) => {
    const options = {
      'Choose image/video': () => {
        imageOrVideoPicker();
      },
      'Choose document': () => {
        documentPicker();
      },
      Cancel: () => {},
    };
    return <Actions {...params} options={options} />;
  };

  const loaderVisible = () => {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={Color.primaryLoader} />
      </View>
    );
  };

  // const openBarcodeScanner = () => {
  //   setshowBarCode(true);
  // };

  const barcodeReceived = (e: any) => {
    //const trackingLink = `${RTU_DELIVERY_MESSAGE} https://www.tpcglobe.com/track-info.aspx?id=${e.data}&type=0&service=0`;
    const trackingLink = `${RTU_DELIVERY_MESSAGE} ${COURIER_TRACKING_URL}${e.data}`;
    const msg = getMessageObject('text', trackingLink, null);
    onSend(msg);
    sendSmsToUser(RtuDetail.mobile_no, trackingLink);
    setshowBarCode(false);
  };

  const inputToolbar = () => {
    return null;
  };

  const scrollToBottom = () => {
    bottomRef.current.scrollToBottom();
  };

  const scrollToBottomComponent = () => {
    return (
      <TouchableOpacity
        style={styles.bottomComponentContainer}
        onPress={scrollToBottom}>
        <EvilIcon name="chevron-down" size={36} color={Color.secondaryLoader} />
      </TouchableOpacity>
    );
  };

  const handleAudioPress = async () => {
    if (!startAudio) {
      TrackEvent('audio_recorder', {
        conversation_id: RtuDetail.id,
      });
      setModalVisible(true);
      setStartAudio(true);
      // await prepareRecordingPath(audioPath);
      // await AudioRecorder.startRecording();
      await startTimer();
    }
  };

  const startTimer = () => {
    // AudioRecorder.onProgress = (data: any) => {
    //   setCurrentTime(Math.floor(data.currentTime));
    // };
  };

  const openAlert = async () => {
    setModalVisible(false);
    setStartAudio(false);
    // await AudioRecorder.stopRecording();
    AlertMessage({
      title: 'Send Audio',
      message: 'Would you like to send this audio?',
      onPress: () => saveAudio(),
    });
  };

  const saveAudio = async () => {
    TrackEvent('audio_saved', {
      conversation_id: RtuDetail.id,
    });
    setIsMediaLoading(true);
    const fileName = `${new Date().getTime()}.ogg`;
    const file = {
      // path: Platform.OS === 'ios' ? audioPath : `file://${audioPath}`,
      fileName,
      type: 'audio/ogg',
    };
    const url = await documentUpload(file, 'aws');
    const msg = getMessageObject('audio', url, fileName);
    onSend(msg);
  };

  const closeModal = async () => {
    setModalVisible(false);
    setStartAudio(false);
    // await AudioRecorder.stopRecording();
  };

  const prepareRecordingPath = (path: any) => {
    // AudioRecorder.prepareRecordingAtPath(path, {
    //   SampleRate: RECORD_OPTIONS.sampleRate,
    //   Channels: RECORD_OPTIONS.channels,
    //   AudioQuality: RECORD_OPTIONS.audioQuality,
    //   AudioEncoding: RECORD_OPTIONS.audioEncoding,
    //   AudioEncodingBitRate: RECORD_OPTIONS.audioEncodingBitRate,
    // });
  };

  const renderMessageImage = (data: any) => {
    const images = [
      {
        url: data.currentMessage.image,
      },
    ];

    return (
      <TouchableOpacity onPress={openImageViewer.bind(props, images)}>
        <Image
          source={{uri: data.currentMessage.image}}
          style={styles.imageStyle}
        />
      </TouchableOpacity>
    );
  };

  const openImageViewer = (image: any) => {
    setShowImageViewer(true);
    setImageUrl(image);
  };

  const closeImageViewer = () => {
    setShowImageViewer(false);
  };

  const closeBarCodeViewer = () => {
    setshowBarCode(false);
  };

  const callFarmer = () => {
    let phoneNumber = '';
    if (Platform.OS === 'android') {
      phoneNumber = `tel:${RtuDetail.mobile_no}`;
    } else {
      phoneNumber = `telprompt:${RtuDetail.mobile_no}`;
    }

    Linking.openURL(phoneNumber);
  };

  const openTrackingModal = () => {
    settrackingmodalVisible(true);
  };

  const closeTrackingModal = () => {
    settrackingmodalVisible(false);
  };

  const saveTrackingNumber = (params: any) => {
    //const trackingLink = `${RTU_DELIVERY_MESSAGE}  https://www.tpcglobe.com/track-info.aspx?id=${params}&type=0&service=0`;
    const trackingLink = `${RTU_DELIVERY_MESSAGE} ${COURIER_TRACKING_URL}${params}`;
    const msg = getMessageObject('text', trackingLink, null);
    onSend(msg);
    sendSmsToUser(RtuDetail.mobile_no, trackingLink);
    settrackingmodalVisible(false);
  };

  const closeRtu = () => {
    rtuClose(RtuDetail.id)
      .then((response: any) => {
        ToastAndroid.show(response, ToastAndroid.BOTTOM);
        Navigation.popTo(ComponentIds.RtuList);
      })
      .catch((error: string) => {
        ToastAndroid.show(error, ToastAndroid.BOTTOM);
      });
  };

  const closeComment = () => {
    setModalVisible1(false);
    setInputValue('');
    setDate('');
    setSelected('');
    setIsfollowup(false);
    setIscomments(false);
  };

  const backToviewcomments = () => {
    setInputValue('');
    setDate('');
    setSelected('');
    setIsfollowup(false);
    setIscomments(false);
  };

  const sendComment = () => {
    if (inputValue !== '') {
      sendingComment(props.RtuDetail.id, inputValue)
        .then((response: any) => {
          ToastAndroid.show('Comment Sent Successfully', ToastAndroid.BOTTOM);
          setComments(response?.cro_comments);
          setInputValue('');
          setIsfollowup(false);
          setIscomments(false);
          // if(date !== ''){
          // postfollowup(props.OnlineResourceDetail.user_id,date,props.authData.data.id).then((res:any)=>{
          //   setDate('');
          // setSelected('');
          // }
        })
        .catch((error: string) => {
          ToastAndroid.show('Unable to sent comment', ToastAndroid.BOTTOM);
          setModalVisible1(false);
          setInputValue('');
          setIsfollowup(false);
          setIscomments(false);
        });
    } else if (date !== '') {
      postfollowup(props.RtuDetail.user_id, date, props.authData.data.id)
        .then((res: any) => {
          setDate('');
          setSelected('');
          setIsfollowup(false);
          setIscomments(false);
          ToastAndroid.show(
            'Followup time added Successfully',
            ToastAndroid.BOTTOM,
          );
        })
        .catch(err => {
          setDate('');
          setSelected('');
          setIsfollowup(false);
          setIscomments(false);
        });
    } else {
      ToastAndroid.show("Field Can't be empty", ToastAndroid.BOTTOM);
    }
  };

  return (
    <Root>
      <Container>
        <GiftedChat
          renderMessageImage={renderMessageImage}
          renderLoading={loaderVisible}
          messages={messages}
          onSend={onSend}
          renderBubble={renderBubble}
          renderMessageAudio={renderAudio}
          renderMessageVideo={RenderVideo}
          renderCustomView={renderCustomView}
          renderSend={renderSend}
          // renderActions={!isMediaLoading ? renderActions : null}
          renderInputToolbar={
            toolbarVisible ? inputToolbar : renderInputToolbar
          }
          user={{
            _id: props.authData.data.id,
            name: props.authData.data.role,
            avatar:
              props.authData.data.role === 'Admin'
                ? ADMIN_ICON_URL
                : PROFESSOR_ICON_URL,
          }}
          textInputProps={{
            editable: !isMediaLoading,
            placeholder: !isMediaLoading
              ? 'Type a message....'
              : 'Uploading media ...',
            selectTextOnFocus: !isMediaLoading,
          }}
          inverted={false}
          ref={bottomRef}
          scrollToBottom={true}
          scrollToBottomComponent={scrollToBottomComponent}
          showAvatarForEveryMessage={true}
        />
        <KeyboardAvoidingView />
        {isMediaLoading && (
          <View style={styles.overLayLoader}>
            <ActivityIndicator
              size="large"
              color={Color.secondaryLoader}
              style={{backgroundColor: 'rgba(0,0,0,0)'}}
            />
            <Text style={{color: Color.lightText}}>
              Uploading media please wait...
            </Text>
          </View>
        )}
        <Modal animationType="fade" transparent={true} visible={modalVisible}>
          <View style={styles.centeredView}>
            <View style={styles.modalView}>
              <Text style={styles.modalText}>Recording</Text>
              <Image style={styles.recorder} source={mic} />
              <Text style={styles.modalText}>
                {moment.utc(currentTime * 1000).format('HH:mm:ss')}
              </Text>
              <View style={styles.buttonOrder}>
                <Button
                  full={true}
                  success={true}
                  style={styles.saveButton}
                  onPress={openAlert}>
                  <Text>Save</Text>
                </Button>
                <Button full={true} warning={true} onPress={closeModal}>
                  <Text>Cancel</Text>
                </Button>
              </View>
            </View>
          </View>
        </Modal>
        <Modal
          visible={showImageViewer}
          transparent={true}
          onRequestClose={closeImageViewer}>
          <ImageViewer imageUrls={imageUrl} useNativeDriver={true} />
        </Modal>
        <Modal
          visible={showBarCode}
          transparent={true}
          onRequestClose={closeBarCodeViewer}>
          {/* <BarcodeScanner
            onBarCodeRead={barcodeReceived}
            style={{flex: 1}}
            torchMode="off"
            cameraType="back"
          /> */}
        </Modal>

        <Modal animationType="fade" transparent={true} visible={modalVisible1}>
          <View style={styles.centeredView1}>
            <View style={styles.modalView1}>
              {!iscomment && !isfollowup && (
                <>
                  <View
                    style={{
                      display: 'flex',
                      marginTop: 10,
                      justifyContent: 'flex-start',
                      alignItems: 'flex-start',
                      width: '100%',
                    }}>
                    <Text style={{fontSize: 18, fontWeight: '700'}}>
                      Comments
                    </Text>
                  </View>
                  <View
                    style={{
                      display: 'flex',
                      backgroundColor: '#f2f2f2',
                      width: '100%',
                      flexDirection: 'column',
                      justifyContent: 'center',
                      alignItems: 'center',
                      borderRadius: 20,
                      marginTop: 10,
                      height: 180,
                    }}>
                    <ScrollView style={{width: '100%'}}>
                      <View style={{padding: 15}}>
                        <Text style={styles.textwhite}>{comments}</Text>
                      </View>
                    </ScrollView>
                  </View>
                </>
              )}
              {!iscomment && !isfollowup && (
                <>
                  <View
                    style={{
                      display: 'flex',
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      width: '100%',
                    }}>
                    <TouchableOpacity
                      onPress={() => {
                        setIscomments(!iscomment);
                      }}
                      style={{padding: 5, flexDirection: 'row', marginTop: 15}}>
                      <Text style={{color: 'blue'}}>Add Comment</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={{padding: 5, flexDirection: 'row', marginTop: 15}}
                      onPress={() => {
                        setIsfollowup(!isfollowup);
                      }}>
                      <Text style={{color: 'blue'}}>Add Followup</Text>
                    </TouchableOpacity>
                  </View>
                </>
              )}
              {(iscomment || isfollowup) && (
                <>
                  <TouchableOpacity
                    style={{
                      display: 'flex',
                      flexDirection: 'row',
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}
                    onPress={() => backToviewcomments()}>
                    <EvilIcon name="chevron-left" color="black" size={25} />
                    <Text style={{color: 'blue'}}>back</Text>
                  </TouchableOpacity>
                </>
              )}
              {iscomment && (
                <>
                  <View
                    style={{
                      display: 'flex',
                      width: '100%',
                      flexDirection: 'column',
                      justifyContent: 'flex-start',
                      alignItems: 'flex-start',
                      marginTop: 10,
                    }}>
                    <Text style={{fontSize: 18, fontWeight: '700'}}>
                      Add Comment
                    </Text>
                  </View>
                  <View
                    style={{
                      display: 'flex',
                      backgroundColor: '#f2f2f2',
                      width: '100%',
                      flexDirection: 'column',
                      borderRadius: 10,
                      justifyContent: 'center',
                      alignItems: 'center',
                      marginTop: 10,
                    }}>
                    <TextInput
                      placeholder="Enter something..."
                      value={inputValue}
                      style={{
                        backgroundColor: '#f2f2f2',
                        width: '100%',
                        borderRadius: 10,
                      }}
                      onChangeText={value => setInputValue(value)}
                    />
                  </View>
                </>
              )}
              {isfollowup && (
                <>
                  <View
                    style={{
                      display: 'flex',
                      width: '100%',
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginTop: 10,
                    }}>
                    <View
                      style={{
                        display: 'flex',
                        flexDirection: 'row',
                        alignItems: 'center',
                      }}>
                      <Text
                        style={{
                          fontSize: 18,
                          fontWeight: '700',
                          marginRight: 12,
                        }}>
                        Remind me
                      </Text>
                      <View
                        style={{
                          display: 'flex',
                          flexDirection: 'row',
                          justifyContent: 'flex-start',
                          alignItems: 'center',
                        }}>
                        <Icon
                          name="clockcircle"
                          type="AntDesign"
                          color="black"
                          size={10}
                        />
                        <Text style={{fontSize: 18, marginLeft: 6}}>When?</Text>
                      </View>
                    </View>
                    <View>
                      <TouchableOpacity
                        onPress={() => {
                          setDate('');
                          setSelected('');
                          setOpen(false);
                        }}
                        style={{
                          display: 'flex',
                          flexDirection: 'row',
                          justifyContent: 'flex-start',
                        }}>
                        <Text
                          style={{
                            padding: 5,
                            paddingLeft: 10,
                            paddingRight: 10,
                            borderRadius: 10,
                            color: 'red',
                          }}>
                          Reset
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                  {!open && (
                    <>
                      <View
                        style={{
                          display: 'flex',
                          width: '100%',
                          flexDirection: 'row',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginTop: 10,
                        }}>
                        <TouchableOpacity
                          onPress={() => {
                            setDate(moment(new Date()).add(15, 'm').toDate());
                            setSelected('15m');
                          }}>
                          <Text
                            style={
                              selected === '15m'
                                ? {
                                    backgroundColor: '#f2f2f2',
                                    padding: 5,
                                    paddingLeft: 10,
                                    paddingRight: 10,
                                    borderRadius: 10,
                                  }
                                : {
                                    backgroundColor: 'lightgrey',
                                    padding: 5,
                                    paddingLeft: 10,
                                    paddingRight: 10,
                                    borderRadius: 10,
                                  }
                            }>
                            15 mins
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => {
                            setDate(moment(new Date()).add(30, 'm').toDate());
                            setSelected('30m');
                          }}>
                          <Text
                            style={
                              selected === '30m'
                                ? {
                                    backgroundColor: '#f2f2f2',
                                    padding: 5,
                                    paddingLeft: 10,
                                    paddingRight: 10,
                                    borderRadius: 10,
                                  }
                                : {
                                    backgroundColor: 'lightgrey',
                                    padding: 5,
                                    paddingLeft: 10,
                                    paddingRight: 10,
                                    borderRadius: 10,
                                  }
                            }>
                            30 mins
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => {
                            setDate(moment(new Date()).add(1, 'h').toDate());
                            setSelected('1h');
                          }}>
                          <Text
                            style={
                              selected === '1h'
                                ? {
                                    backgroundColor: '#f2f2f2',
                                    padding: 5,
                                    paddingLeft: 10,
                                    paddingRight: 10,
                                    borderRadius: 10,
                                  }
                                : {
                                    backgroundColor: 'lightgrey',
                                    padding: 5,
                                    paddingLeft: 10,
                                    paddingRight: 10,
                                    borderRadius: 10,
                                  }
                            }>
                            1 hour
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => {
                            setDate(moment(new Date()).add(2, 'h').toDate());
                            setSelected('2h');
                          }}>
                          <Text
                            style={
                              selected === '2h'
                                ? {
                                    backgroundColor: '#f2f2f2',
                                    padding: 5,
                                    paddingLeft: 10,
                                    paddingRight: 10,
                                    borderRadius: 10,
                                  }
                                : {
                                    backgroundColor: 'lightgrey',
                                    padding: 5,
                                    paddingLeft: 10,
                                    paddingRight: 10,
                                    borderRadius: 10,
                                  }
                            }>
                            2 hour
                          </Text>
                        </TouchableOpacity>
                      </View>
                      <TouchableOpacity
                        onPress={() => setOpen(true)}
                        style={{
                          display: 'flex',
                          flexDirection: 'row',
                          justifyContent: 'flex-start',
                          alignItems: 'flex-start',
                          marginTop: 10,
                        }}>
                        <Text
                          style={{
                            backgroundColor: 'lightgrey',
                            padding: 5,
                            paddingLeft: 10,
                            paddingRight: 10,
                            borderRadius: 10,
                          }}>
                          custom
                        </Text>
                      </TouchableOpacity>
                    </>
                  )}
                  {open && (
                    <>
                      <DatePicker
                        date={date === '' ? new Date() : date}
                        onDateChange={setDate}
                      />
                    </>
                  )}
                </>
              )}
              <View style={styles.buttonOrder}>
                {(iscomment || isfollowup) && (
                  <Button
                    full={true}
                    success={true}
                    style={styles.saveButton}
                    onPress={() => {
                      sendComment();
                    }}>
                    <Text>Add</Text>
                  </Button>
                )}
                {!iscomment && !isfollowup && (
                  <Button
                    style={{borderRadius: 20}}
                    full={true}
                    warning={true}
                    onPress={() => {
                      closeComment();
                    }}>
                    <Text>Close</Text>
                  </Button>
                )}
              </View>
            </View>
          </View>
        </Modal>

        <DialogInput
          isDialogVisible={trackingmodalVisible}
          title="Courier Tracking Number"
          message="Enter Tracking Number"
          hintInput="TNJ000000"
          submitInput={saveTrackingNumber}
          closeDialog={closeTrackingModal}
        />
      </Container>
    </Root>
  );
};

function mapStatetoProps(state: any) {
  return {
    authData: state.auth,
  };
}

export default connect(mapStatetoProps)(RtuDetailPage);
