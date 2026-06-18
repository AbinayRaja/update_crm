import React, { useState, useEffect, useRef } from 'react';
import { Container, Root, View, Text, Button } from 'native-base';
import { GiftedChat, Actions, Send } from 'react-native-gifted-chat';
import {
  KeyboardAvoidingView,
  ActivityIndicator,
  ToastAndroid,
  TouchableOpacity,
  Platform,
  PermissionsAndroid,
  Modal,
  Image,
  Linking,
  BackHandler,
  TextInput,
  ScrollView,
} from 'react-native';
import ImagePicker from 'react-native-image-crop-picker';
import 'react-native-get-random-values';
import { v4 as uuid } from 'uuid';
import RenderVideo from '../../../../components/Chat/RenderVideo';
import {
  RenderAudio,
  renderInputToolbar,
  renderBubble,
} from '../../../../components/Chat/RenderBubble';
import renderCustomView from '../../../../components/Chat/RenderCustomView';
import {
  sendMessage,
  getConversations,
  closeConversations,
  readMessageConversation,
  docStorage,
  closeCase,
  reminderClose,
  paymentMessage,
  consultationPaymentMessage,
  getPaymentStatus,
  sendingSolution,
  gobackMessagetype,
  sendingComment,
  postfollowup,
  sendingSolutiondt,
  sendingAmount,
  userFollowUp,
  getDealsDetails,
} from './Chat.action';
import { documentUpload, getDocumentPicker } from '../../../../lib/docUpload';
import { isValidFileSize } from '../../../../lib/fileUploadSize';
import styles from './StyleSheet';
import { Color } from '../../../../styles';
import {
  WEB_SOCKET_URL,
  MESSAGES,
  ADMIN_ICON_URL,
  PROFESSOR_ICON_URL,
  RECORD_OPTIONS,
} from '../../../../constants/constant';
import { Navigation } from 'react-native-navigation';
import { ComponentIds } from '../../../../constants';
import TrackPlayer from 'react-native-track-player';
import EvilIcon from 'react-native-vector-icons/EvilIcons';
import AlertMessage from '../../../../components/AlertMessage';
import { connect } from 'react-redux';
import * as layout from '../../../../navigation/layouts';
import RenderAudioRecord from '../../../../components/Chat/RenderAudioRecord';
import mic from '../../../../assets/mic.png';
import moment from 'moment';
import { updateCattleType } from '../../../../redux/actions/Case/UpdateCattleType';
import { TrackScreen, TrackEvent } from '../../../../lib/analytics';
import { UpdateMessageCount } from '../../../../redux/actions/Conversation/UpdateMessageCount';
import ImageViewer from 'react-native-image-zoom-viewer';
import PaymentAlertMessage from '../../../../components/PaymentAlert';
import PaymentStatusAlertMessage from '../../../../components/PaymentStatusAlert';
import Icon from 'react-native-vector-icons/FontAwesome';
import { Closecomplete, Admin, Cro, ClosecompleteAdmin } from './Chatusers';
import DatePicker from 'react-native-date-picker';
import { http } from '../../../../lib/http';
import { mobileNumber } from './../../../../lib/normalize';
import Ionicons from 'react-native-vector-icons/MaterialIcons';
import uploadAudio from './../../../../lib/uploadAudio';

import { sanitizeMessages } from '../../../../utils/sanitizeMessages';

const ChatPage = (props: any) => {
  const { ChatDetail, usermobile, authData, dispatch, componentId } = props;
  const webAdminRole = props?.authData?.data?.web_admin_role;
  const MaterialIcons =
    require('react-native-vector-icons/MaterialIcons').default;
  const mobile = props?.usermobile;
  const [messages, setMessages] = useState(sanitizeMessages(ChatDetail?.messages || []));
  const [isMediaLoading, setIsMediaLoading] = useState(false);
  const [toolbarVisible, setToolbarVisible] = useState(false);
  const [comments, setComments] = useState<any[]>([]);
  const [startAudio, setStartAudio] = useState(false);
  const [date, setDate] = useState<any>('');
  const [open, setOpen] = useState(false);
  const [iscomment, setIscomments] = useState(false);
  const [isfollowup, setIsfollowup] = useState(false);
  const [hasPermission, setHasPermission] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalVisible1, setModalVisible1] = useState(false);
  const [amountModel, setAmountModel] = useState(false);
  const [currentTime, setCurrentTime] = useState(0.0);
  const [showImageViewer, setShowImageViewer] = useState(false);
  const [imageUrl, setImageUrl] = useState([]);
  const [inputValue, setInputValue] = useState<any>('');
  const [amountofCase, setAmountofCase] = useState<any>('');
  const [selected, setSelected] = useState<any>();
  const [currentAudioId, setCurrentAudioId] = useState<string | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);

  const bottomRef: any = useRef(null);
  const recorderRef = useRef<any>(null);
  const recordedFile = useRef<any>(null);

  const scrollToBottom = () => {
    bottomRef.current?.scrollToBottom();
  };

  const handleAudioStart = (recorder: any) => {
    recorderRef.current = recorder;
    setRecordingTime(0);
    setModalVisible(true);
    recorder.addRecordBackListener((e: any) => {
      setRecordingTime(Math.floor(e.currentPosition / 1000));
    });
  };


  useEffect(() => {
    const setupTopBarButtons = async () => {
      const callIcon = await MaterialIcons.getImageSource('call', 22, 'white');

      let buttons: any[] = [
        {
          id: 'dialler',
          icon: callIcon,
          color: 'white',
          showAsAction: 'always',
        },
      ];

      if (webAdminRole === 'Cro' || webAdminRole === 'CRM') {
        buttons.push(
          {
            id: ComponentIds.caseClosed,
            text: 'Close Case',
            color: Color.darkColor,
            showAsAction: 'never',
          },
          {
            id: ComponentIds.Amount,
            text: 'Add Revenue',
            color: Color.darkColor,
            showAsAction: 'never',
          },
          {
            id: ComponentIds.sendSolution,
            text: 'Send Solution',
            color: Color.darkColor,
            showAsAction: 'never',
          },
        );
      }

      buttons.push(
        {
          id: ComponentIds.CommentType,
          text: 'Add Comments',
          color: Color.darkColor,
          showAsAction: 'never',
        },
        {
          id: ComponentIds.gotoUser,
          text: 'View User',
          color: 'white',
          showAsAction: 'never',
        },
      );

      Navigation.mergeOptions(componentId, {
        topBar: {
          rightButtons: buttons,
          rightButtonColor: 'white',
        },
      });
    };

    setupTopBarButtons();
  }, []);


  const cancelRecording = async () => {
    try {
      await recorderRef.current?.stopRecorder();
      recorderRef.current?.removeRecordBackListener();
    } catch (e) { }
    recordedFile.current = null;
    setModalVisible(false);
    setRecordingTime(0);
  };

  const stopRecording = async () => {
    const path = await recorderRef.current?.stopRecorder();
    recorderRef.current?.removeRecordBackListener();
    return path;
  };

  const saveRecording = async () => {
    try {
      const path = await stopRecording();
      if (!path) return;
      const file = {
        uri: Platform.OS === 'android' ? `file://${path}` : path,
        name: `${Date.now()}.mp3`,
        type: 'audio/mp3',
      };
      setModalVisible(false);
      setIsMediaLoading(true);
      const url = await documentUpload(file, 'aws');
      const msg = {
        _id: Date.now(),
        createdAt: new Date(),
        user: { _id: props.authData.data.id },
        audio: url,
      };
      onSend([msg]);
    } catch (e) {
    } finally {
      setIsMediaLoading(false);
    }
  };

  useEffect(() => {
    const backAction = () => {
      Navigation.popTo(ComponentIds.Conversation);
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

    if (ChatDetail?.message_type === MESSAGES?.caseClosed) {
      setToolbarVisible(true);
    } else if (ChatDetail?.message_type?.includes('Completed')) {
      setToolbarVisible(true);
    }

    TrackScreen('Chat List');

    if (ChatDetail?.unread_message_count > 0) {
      readMessageConversation(ChatDetail?.id);
      props.dispatch(UpdateMessageCount(ChatDetail?.id));
    }

    const cattleType = ChatDetail?.cattle_type.split('-');
    props.dispatch(updateCattleType(cattleType[0]));

    if (ChatDetail?.message_type === MESSAGES.consultationCompleted) {
      setToolbarVisible(true);
    }

    getComments();

    getConversations(ChatDetail?.id)
      .then((res: any) => {
        setMessages(sanitizeMessages(res.messages || []));
      })
      .catch(err => {
        console.error('getConversations error:', err);
        setMessages([]);
      });

    const ws = new WebSocket(WEB_SOCKET_URL);
    ws.onopen = () => { };
    ws.onmessage = msg => {
      const parse = JSON.parse(msg.data);
      if (ChatDetail?.id === Number(parse.id)) {
        setMessages(sanitizeMessages(parse.messages || []));
      }
    };

    checkPermission().then(async (isPermission: any) => {
      setHasPermission(isPermission);
    });

    scrollToBottom();



    const navigationButtonEventListener =
      Navigation.events().registerNavigationButtonPressedListener(
        ({ buttonId }) => {
          switch (buttonId) {
            case ComponentIds.caseCompleted:
              if (ChatDetail.message_type === MESSAGES.consultationCompleted) {
                TrackEvent('case_closed', { conversation_id: ChatDetail.id });
                ToastAndroid.show(MESSAGES.caseClosed, ToastAndroid.BOTTOM);
              } else {
                AlertMessage({
                  title: 'Case Completed',
                  message: 'Do you want to mark this case as completed?',
                  onPress: () => conversationsClose(),
                });
              }
              break;
            case ComponentIds.solutionId:
              if (ChatDetail.message_type === MESSAGES.consultationCompleted) {
                ToastAndroid.show(MESSAGES.caseClosed, ToastAndroid.BOTTOM);
              } else {
                goToCaseScreen();
              }
              break;
            case ComponentIds.caseClosed:
              AlertMessage({
                title: 'Close Case',
                message: 'Do you want to close this case?',
                onPress: () => closeReminderAndCase(),
              });
              break;
            case ComponentIds.reminderClose:
              AlertMessage({
                title: 'Close Reminder',
                message: 'Do you want to close all the reminders for this case?',
                onPress: () => closeReminder(),
              });
              break;
            case ComponentIds.paymentLink:
              if (
                ChatDetail.message_type === 'Bot Followup' ||
                ChatDetail.message_type === 'DT Followup' ||
                ChatDetail.message_type === 'Consultation'
              ) {
                AlertMessage({
                  title: 'Payment Option',
                  message: 'Do you want to send payment option?',
                  onPress: () => sendPaymentOption(),
                });
              } else {
                ToastAndroid.show(MESSAGES.paymentLink, ToastAndroid.BOTTOM);
              }
              break;
            case ComponentIds.dialler:
              frt_update();
              callFarmer();
              break;
            case ComponentIds.sendSolution:
              AlertMessage({
                title: 'Send Solution',
                message: 'Do you want to send solution for this case?',
                onPress: () => sendSolution(),
              });
              break;
            case ComponentIds.BackMessageType:
              AlertMessage({
                title: 'Go Back',
                message: 'Do you want to go back previous state of this case?',
                onPress: () => gobackState(),
              });
              break;
            case ComponentIds.CommentType:
              setModalVisible1(true);
              break;
            case ComponentIds.Amount:
              setAmountModel(true);
              break;
            case ComponentIds.UserFollowUp:
              sendFollowup();
              break;
            case ComponentIds.gotoUser:
              if (mobile) {
                gotoUser(mobile);
              } else {
                props.gotoUser(ChatDetail?.mobile_no);
              }
              break;

            case ComponentIds.ViewPage:
              const viewPageLayout: any = layout.ViewPage;
              viewPageLayout.component.passProps = {
                ...viewPageLayout.component.passProps,
                ViewPage: {
                  isDeal: false,
                  webAdminRole: props.authData.data.web_admin_role,
                  userDetails: ChatDetail,
                },
              };
              viewPageLayout.component.options = {
                topBar: {
                  title: {
                    text: `View Case: ${ChatDetail?.id}`,
                    fontSize: 17,
                    color: 'white',
                    alignment: 'center',
                  },
                  subtitle: {
                    text: `Created At ${moment(ChatDetail?.created_at).format('DD-MM-YYYY,h:mm')}`,
                    fontSize: 11,
                    color: 'white',
                    alignment: 'center',
                  },
                  background: {
                    color: 'green',
                  },
                },
              };
              Navigation.push(componentId, viewPageLayout);
              break;
          }
        },
      );

    return () => {
      stopPlayer();
      ws.close();
      unsubscribe.remove();
      navigationButtonEventListener.remove();
    };
  }, []);

  const mergeFunction = (item: any) => {
    const chatLayout: any = layout.UserDetail;
    chatLayout.component.options.topBar.subtitle.text = item?.mobile_no;
    chatLayout.component.options.topBar.title.text = item.name;
    chatLayout.component.passProps.UserDetail = item;
    Navigation.push('chatDetailComponent', chatLayout);
  };

  const gotoUser = (item: any) => {
    http
      .get(`/v1/users/mobile/+91${item}`)
      .then(async response => {
        mergeFunction(response);
      })
      .catch(err => { });
  };

  const checkIsUserPaid = (userId: number) => {
    getPaymentStatus(userId)
      .then((response: any) => {
        PaymentStatusAlertMessage({ title: 'Payment Status', message: response });
      })
      .catch((error: string) => {
        PaymentAlertMessage({
          title: 'Payment Status',
          message: 'The user has not made the payment. Do you want to send the payment option?',
        });
      });
  };

  const checkPermission = () => {
    if (Platform.OS !== 'android') {
      return Promise.resolve(true);
    }
    const info: any = {
      title: MESSAGES.microPhoneTitle,
      message: MESSAGES.microPhonePermission,
    };
    return PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
      info,
    ).then((result: any) => {
      return result === true || result === PermissionsAndroid.RESULTS.GRANTED;
    });
  };

  const stopPlayer = async () => {
    try {
      if (TrackPlayer && typeof TrackPlayer.stop === 'function') {
        await TrackPlayer.stop();
      }
    } catch (e) { }
  };

  const conversationsClose = () => {
    closeConversations(ChatDetail.id)
      .then((response: any) => {
        ToastAndroid.show(response, ToastAndroid.BOTTOM);
        Navigation.popTo(ComponentIds.UserDetail);
      })
      .catch((error: string) => {
        ToastAndroid.show(error, ToastAndroid.BOTTOM);
      });
  };

  const closeReminderAndCase = () => {
    reminderClose(ChatDetail.id)
      .then(() => caseClose())
      .catch((error: string) => {
        ToastAndroid.show(error, ToastAndroid.BOTTOM);
        caseClose();
      });
  };

  const caseClose = () => {
    closeCase(ChatDetail.id)
      .then((response: any) => {
        ToastAndroid.show(response, ToastAndroid.BOTTOM);
        Navigation.popTo(ComponentIds.UserDetail);
      })
      .catch((error: string) => {
        ToastAndroid.show(error, ToastAndroid.BOTTOM);
      });
  };

  const sendPaymentOption = () => {
    if (ChatDetail.message_type === 'Consultation') {
      consultationPaymentMessage(ChatDetail.id)
        .then((response: any) => {
          ToastAndroid.show(response, ToastAndroid.BOTTOM);
          Navigation.popTo(ComponentIds.Conversation);
        })
        .catch((error: string) => {
          ToastAndroid.show(error, ToastAndroid.BOTTOM);
        });
    } else {
      paymentMessage(ChatDetail.id)
        .then((response: any) => {
          ToastAndroid.show(response, ToastAndroid.BOTTOM);
          Navigation.popTo(ComponentIds.Conversation);
        })
        .catch((error: string) => {
          ToastAndroid.show(error, ToastAndroid.BOTTOM);
        });
    }
  };

  const closeReminder = () => {
    reminderClose(ChatDetail.id)
      .then((response: any) => {
        ToastAndroid.show(response, ToastAndroid.BOTTOM);
        Navigation.popTo(ComponentIds.Conversation);
      })
      .catch((error: string) => {
        ToastAndroid.show(error, ToastAndroid.BOTTOM);
      });
  };

  const sendSolution = () => {
    if (ChatDetail.message_type === 'DT Followup') {
      sendingSolutiondt(ChatDetail.id)
        .then((response: any) => {
          ToastAndroid.show(response, ToastAndroid.BOTTOM);
          Navigation.popTo(ComponentIds.Conversation);
        })
        .catch((error: string) => {
          ToastAndroid.show('Unable to send Solution', ToastAndroid.BOTTOM);
        });
    } else {
      sendingSolution(ChatDetail.id)
        .then((response: any) => {
          ToastAndroid.show(response, ToastAndroid.BOTTOM);
          Navigation.popTo(ComponentIds.Conversation);
        })
        .catch((error: string) => {
          ToastAndroid.show(
            'case status should be Bot Followup or BTAwitingSolution',
            ToastAndroid.BOTTOM,
          );
        });
    }
  };

  const gobackState = () => {
    gobackMessagetype(ChatDetail.id)
      .then((response: any) => {
        ToastAndroid.show(response, ToastAndroid.BOTTOM);
        Navigation.popTo(ComponentIds.Conversation);
      })
      .catch((error: string) => {
        ToastAndroid.show(
          'Case status should be BotDirectTreatment / DTFollowup / BotDTFollowup to perform this action',
          ToastAndroid.BOTTOM,
        );
      });
  };

  const goToCaseScreen = () => {
    const caseLayout: any = layout.CaseList;
    const layoutProps: any = { passProps: { conversationId: ChatDetail.id } };
    Object.assign(caseLayout.component, layoutProps);
    Navigation.push(ComponentIds.Conversation, caseLayout);
  };

  const onSend = (message: any) => {
    const updateMessage = GiftedChat.append(sanitizeMessages(message), messages);
    setMessages(updateMessage);
    sendMessage(ChatDetail.id, message);
    setIsMediaLoading(false);
  };

  const getMessageObject = (content: string, uri: any, fileName: any) => {
    const msg: any = {
      _id: uuid(),
      createdAt: new Date(),
      user: {
        _id: props.authData.data.id,
        name: props.authData.data.role,
        avatar:
          props.authData.data.role === 'Admin' ? ADMIN_ICON_URL : PROFESSOR_ICON_URL,
      },
      [content]: uri,
    };
    if (content === 'doc') {
      msg.fileName = fileName;
    }
    return [msg];
  };

  const renderAudio = (props: any) => {
    return (
      <RenderAudio
        {...props}
        currentAudioId={currentAudioId}
        setCurrentAudioId={setCurrentAudioId}
      />
    );
  };

  const renderSend = (props: any) => {
    if (!props.text.trim() && !isMediaLoading) {
      return <RenderAudioRecord onStart={handleAudioStart} />;
    }
    return (
      <Send {...props}>
        <View style={styles.sendingContainer}>
          <Icon name="send" style={styles.sendIcon} />
        </View>
      </Send>
    );
  };

  const imageOrVideoPicker = () => {
    TrackEvent('image_video_picker_clicked', { conversation_id: ChatDetail.id });
    ImagePicker.openPicker({})
      .then((result: any) => {
        if (isValidFileSize(result.size)) {
          const isVideo = result.mime.startsWith('video');
          AlertMessage({
            title: isVideo ? 'Send Video' : 'Send Image',
            message: isVideo
              ? 'Would you like to send this video?'
              : 'Would you like to send this image?',
            onPress: () => sendSelectedImage(result),
          });
        } else {
          ToastAndroid.show(MESSAGES.fileSizeValidation, ToastAndroid.BOTTOM);
        }
      })
      .catch(() => null);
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
      .catch(() => setIsMediaLoading(false));
  };

  const documentPicker = async () => {
    try {
      setIsMediaLoading(true);
      const file = await getDocumentPicker();
      const url = await documentUpload(file);
      const msg = getMessageObject('doc', url, file.name);
      onSend(msg);
    } catch (e) {
    } finally {
      setIsMediaLoading(false);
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
      .catch(() => setIsMediaLoading(false));
  };

  const renderActions = (params: any) => {
    const options = {
      'Choose image/video': () => imageOrVideoPicker(),
      'Choose document': () => documentPicker(),
      Cancel: () => { },
    };
    return <Actions {...params} options={options} />;
  };

  const loaderVisible = () => (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={Color.primaryLoader} />
    </View>
  );

  const inputToolbar = () => null;

  const scrollToBottomComponent = () => (
    <TouchableOpacity style={styles.bottomComponentContainer} onPress={scrollToBottom}>
      <EvilIcon name="chevron-down" size={36} color={Color.secondaryLoader} />
    </TouchableOpacity>
  );

  const saveAudio = async () => {
    try {
      const path = await stopRecording();
      if (!path) return;
      const file = {
        uri: Platform.OS === 'android' ? `file://${path}` : path,
        name: `${Date.now()}.mp3`,
        type: 'audio/mp3',
      };
      setIsMediaLoading(true);
      const url = await documentUpload(file, 'aws');
      const msg = getMessageObject('audio', url, file.name);
      onSend(msg);
    } catch (e) {
      console.error('saveAudio error:', e);
    } finally {
      setIsMediaLoading(false);
    }
  };

  const renderMessageImage = (data: any) => {
    const images = [{ url: data.currentMessage.image }];
    return (
      <TouchableOpacity onPress={openImageViewer.bind(props, images)}>
        <Image source={{ uri: data.currentMessage.image }} style={styles.imageStyle} />
      </TouchableOpacity>
    );
  };

  const openImageViewer = (image: any) => {
    setShowImageViewer(true);
    setImageUrl(image);
  };

  const closeImageViewer = () => setShowImageViewer(false);

  const frt_update = async () => {
    const param = { call_started_at: moment(new Date()).add().toDate().toString() };
    await http
      .put(`v1/cro_comments/${ChatDetail.user_id}`, param)
      .then(() => ToastAndroid.show('FRT successfully added', ToastAndroid.BOTTOM))
      .catch(() =>
        ToastAndroid.show('Something went wrong, Cannot add FRT', ToastAndroid.BOTTOM),
      );
  };

  const callFarmer = () => {
    const phoneNumber =
      Platform.OS === 'android'
        ? `tel:${ChatDetail.mobile_no}`
        : `telprompt:${ChatDetail.mobile_no}`;
    Linking.openURL(phoneNumber);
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

  const getComments = async () => {
    try {
      const params = { conversation_id: ChatDetail?.id };
      const res = await http.get('/v1/cro_comments', { params });
      const croComments = Array.isArray(res?.cro_comments)
        ? res.cro_comments.map((e: any) => ({
          comments: e?.comments ?? '',
          cro_name: e?.admin?.name ?? 'Unknown',
          type: e?.conversation?.message_type ?? '',
          at: e?.created_at
            ? moment(e.created_at).format('DD/MM/YYYY hh:mm:ss A')
            : '',
        }))
        : [];
      setComments(croComments);
    } catch (err) {
      console.error('Failed to fetch comments:', err);
      setComments([]);
    }
  };

  useEffect(() => {
    getComments();
  }, []);

  const sendComment = () => {
    if (inputValue !== '' && iscomment) {
      sendingComment(ChatDetail?.id, inputValue)
        .then(async (response: any) => {
          getComments();
          ToastAndroid.show('Comments added successfully', ToastAndroid.BOTTOM);
          setInputValue('');
          setIscomments(false);
        })
        .catch(() => ToastAndroid.show('Unable to send comment', ToastAndroid.BOTTOM));
    } else if (date !== '' && isfollowup) {
      postfollowup(ChatDetail.user_id, date, props.authData.data.id)
        .then(() => {
          ToastAndroid.show('Followup time added Successfully', ToastAndroid.BOTTOM);
          setDate('');
          setSelected('');
          setIsfollowup(false);
        })
        .catch(() => ToastAndroid.show('Unable to add followup time', ToastAndroid.BOTTOM));
    } else {
      ToastAndroid.show("Field can't be empty", ToastAndroid.BOTTOM);
    }
  };

  const sendAmount = () => {
    sendingAmount(ChatDetail.id, amountofCase)
      .then(() => {
        ToastAndroid.show('Amount sent successfully', ToastAndroid.BOTTOM);
        setAmountModel(false);
      })
      .catch(() => ToastAndroid.show('Unable to send Amount', ToastAndroid.BOTTOM));
  };

  const sendFollowup = () => {
    userFollowUp(ChatDetail.id)
      .then(() => { })
      .catch(err => ToastAndroid.show(err, ToastAndroid.BOTTOM));
  };

  const { autoOpenModal } = props;

  useEffect(() => {
    if (!autoOpenModal) return;
    switch (autoOpenModal) {
      case 'comment':
        setModalVisible1(true);
        break;
      case 'amount':
        setAmountModel(true);
        break;
      case 'caseCompleted':
        AlertMessage({
          title: 'Case Completed',
          message: 'Do you want to mark this case as completed?',
          onPress: () => conversationsClose(),
        });
        break;
      case 'sendSolution':
        AlertMessage({
          title: 'Send Solution',
          message: 'Do you want to send solution?',
          onPress: () => sendSolution(),
        });
        break;
      case 'solution':
        goToCaseScreen();
        break;
      case 'backMessage':
        AlertMessage({
          title: 'Go Back',
          message: 'Do you want to go back previous state?',
          onPress: () => gobackState(),
        });
        break;
      case 'caseClosed':
        AlertMessage({
          title: 'Close Case',
          message: 'Do you want to close this case?',
          onPress: () => closeReminderAndCase(),
        });
        break;
      case 'reminderClose':
        AlertMessage({
          title: 'Close Reminder',
          message: 'Do you want to close all reminders?',
          onPress: () => closeReminder(),
        });
        break;
    }
  }, [autoOpenModal]);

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
          renderActions={!isMediaLoading ? renderActions : null}
          renderInputToolbar={toolbarVisible ? inputToolbar : renderInputToolbar}
          user={{
            _id: props.authData.data.id,
            name: props.authData.data.role,
            avatar:
              props.authData.data.role === 'Admin' ? ADMIN_ICON_URL : PROFESSOR_ICON_URL,
          }}
          textInputProps={{
            editable: !isMediaLoading,
            placeholder: !isMediaLoading ? 'Type a message...' : 'Uploading media ...',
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
              style={{ backgroundColor: 'rgba(0,0,0,0)' }}
            />
            <Text style={{ color: Color.lightText }}>Uploading media please wait...</Text>
          </View>
        )}

        <Modal animationType="fade" transparent visible={modalVisible}>
          <View style={styles.centeredView}>
            <View style={styles.modalView}>
              <Text style={styles.modalText}>Recording...</Text>
              <Text style={styles.modalText}>
                {moment.utc(recordingTime * 1000).format('HH:mm:ss')}
              </Text>
              <View style={styles.buttonOrder}>
                <Button warning full onPress={cancelRecording}>
                  <Text>Cancel</Text>
                </Button>
                <Button success full style={styles.saveButton} onPress={saveRecording}>
                  <Text>Save</Text>
                </Button>
              </View>
            </View>
          </View>
        </Modal>

        <Modal visible={showImageViewer} transparent={true} onRequestClose={closeImageViewer}>
          <ImageViewer imageUrls={imageUrl} useNativeDriver={true} />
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
                    <Text style={{ fontSize: 18, fontWeight: '700' }}>Comments</Text>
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
                    <ScrollView style={{ width: '100%' }}>
                      <View style={{ padding: 15 }}>
                        {Array.isArray(comments) && comments.length > 0 ? (
                          comments.map((item, index) => (
                            <View key={index} style={{ marginBottom: 10 }}>
                              <Text style={styles.textwhite}>Comment: {item.comments}</Text>
                              <Text style={styles.textwhite}>By: {item.cro_name}</Text>
                              <Text style={styles.textwhite}>At: {item.at}</Text>
                            </View>
                          ))
                        ) : (
                          <Text style={{ color: '#aaa', textAlign: 'center' }}>
                            No comments available
                          </Text>
                        )}
                      </View>
                    </ScrollView>
                  </View>
                </>
              )}
              {!iscomment && !isfollowup && (
                <View
                  style={{
                    display: 'flex',
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    width: '100%',
                  }}>
                  <TouchableOpacity
                    onPress={() => setIscomments(!iscomment)}
                    style={{ padding: 10, flexDirection: 'row', marginTop: 15 }}>
                    <Text style={{ color: 'blue' }}>Add Comment</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={{ padding: 10, flexDirection: 'row', marginTop: 15 }}
                    onPress={() => setIsfollowup(!isfollowup)}>
                    <Text style={{ color: 'blue' }}>Add Followup</Text>
                  </TouchableOpacity>
                </View>
              )}
              {(iscomment || isfollowup) && (
                <TouchableOpacity
                  style={{
                    display: 'flex',
                    flexDirection: 'row',
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                  onPress={() => backToviewcomments()}>
                  <EvilIcon name="chevron-left" color="black" size={25} />
                  <Text style={{ color: 'blue' }}>back</Text>
                </TouchableOpacity>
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
                    <Text style={{ fontSize: 18, fontWeight: '700' }}>Add Comment</Text>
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
                      style={{ backgroundColor: '#f2f2f2', width: '100%', borderRadius: 10 }}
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
                    <View style={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
                      <Text style={{ fontSize: 18, fontWeight: '700', marginRight: 12 }}>
                        Remind me
                      </Text>
                      <View
                        style={{
                          display: 'flex',
                          flexDirection: 'row',
                          justifyContent: 'flex-start',
                          alignItems: 'center',
                        }}>
                        <Icon name="clockcircle" color="black" size={15} />
                        <Text style={{ fontSize: 18, marginLeft: 6 }}>When?</Text>
                      </View>
                    </View>
                    <TouchableOpacity
                      onPress={() => { setDate(''); setSelected(''); setOpen(false); }}
                      style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start' }}>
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
                        {[
                          { label: '15 mins', value: '15m', amount: 15, unit: 'm' },
                          { label: '30 mins', value: '30m', amount: 30, unit: 'm' },
                          { label: '1 hour', value: '1h', amount: 1, unit: 'h' },
                          { label: '2 hour', value: '2h', amount: 2, unit: 'h' },
                        ].map(opt => (
                          <TouchableOpacity
                            key={opt.value}
                            onPress={() => {
                              setDate(moment(new Date()).add(opt.amount, opt.unit).toDate());
                              setSelected(opt.value);
                            }}>
                            <Text
                              style={{
                                backgroundColor: selected === opt.value ? '#f2f2f2' : 'lightgrey',
                                padding: 5,
                                paddingLeft: 10,
                                paddingRight: 10,
                                borderRadius: 10,
                              }}>
                              {opt.label}
                            </Text>
                          </TouchableOpacity>
                        ))}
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
                    <DatePicker
                      date={date === '' ? new Date() : date}
                      onDateChange={setDate}
                    />
                  )}
                </>
              )}
              <View style={styles.buttonOrder}>
                {(iscomment || isfollowup) && (
                  <Button full={true} success={true} style={styles.saveButton} onPress={sendComment}>
                    <Text>Add</Text>
                  </Button>
                )}
                {!iscomment && !isfollowup && (
                  <Button
                    style={{ borderRadius: 20 }}
                    full={true}
                    warning={true}
                    onPress={closeComment}>
                    <Text>Close</Text>
                  </Button>
                )}
              </View>
            </View>
          </View>
        </Modal>

        <Modal animationType="fade" transparent={true} visible={amountModel}>
          <View style={styles.centeredView1}>
            <View style={styles.modalView1}>
              <View
                style={{
                  display: 'flex',
                  width: '100%',
                  flexDirection: 'column',
                  justifyContent: 'flex-start',
                  alignItems: 'flex-start',
                  marginTop: 10,
                }}>
                <Text style={{ fontSize: 18, fontWeight: '700' }}>Add Amount</Text>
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
                  keyboardType="numeric"
                  placeholder="Enter Amount..."
                  value={amountofCase}
                  style={{ backgroundColor: '#f2f2f2', width: '100%', borderRadius: 10 }}
                  onChangeText={value => setAmountofCase(value)}
                />
              </View>
              <View style={styles.buttonOrder}>
                <Button full={true} success={true} style={styles.saveButton} onPress={sendAmount}>
                  <Text>Add</Text>
                </Button>
                <Button
                  style={{ borderRadius: 20 }}
                  full={true}
                  warning={true}
                  onPress={() => setAmountModel(false)}>
                  <Text>Close</Text>
                </Button>
              </View>
            </View>
          </View>
        </Modal>
      </Container>
    </Root>
  );
};

function mapStatetoProps(state: any) {
  return {
    authData: state.auth,
  };
}

export default connect(mapStatetoProps)(ChatPage);