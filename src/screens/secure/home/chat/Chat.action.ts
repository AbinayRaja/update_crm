import {reject} from 'lodash';
import {storage} from '../../../../firebase';
import {http} from '../../../../lib/http';
import {error} from 'react-native-gifted-chat/lib/utils';

const docStorage = (file: any) => {
  return new Promise((resolve, reject) => {
    storage
      .chatImages(file)
      .then((data: any) => {
        storage
          .storageRef(data.metadata.fullPath)
          .getDownloadURL()
          .then((url: any) => {
            resolve(url);
          });
      })
      .catch((error: any) => {
        reject(error);
      });
  });
};

const sendMessage = (id: any, obj: any) => {
  const messageObj = {
    message: {
      ...obj[0],
    },
  };
  return new Promise((resolve, reject) => {
    http
      .put(`v1/conversations/${id}`, messageObj)
      .then((response: any) => {
        resolve(response);
      })
      .catch((error: any) => {
        reject(error);
      });
  });
};

export const getConversations = (id: any) => {
  return new Promise((resolve, reject) => {
    http
      .get(`v1/conversations/${id}`)
      .then((response: any) => {
        resolve(response);
      })
      .catch((error: any) => {
        reject(error);
      });
  });
};

export const closeConversations = (conversationId: any) => {
  return new Promise((resolve, reject) => {
    http
      .put(`v1/conversations/${conversationId}/complete`)
      .then((response: any) => {
        if (response) {
          resolve('Conversation closed sucessfully');
        }
      })
      .catch((error: any) => {
        reject(error.message);
      });
  });
};

export const readMessageConversation = (conversationId: any) => {
  return new Promise((resolve, reject) => {
    http
      .put(`v1/conversations/${conversationId}/mark_as_read`)
      .then((response: any) => {
        if (response) {
          resolve('Conversation message read sucessfully');
        }
      })
      .catch((error: any) => {
        reject(error.message);
      });
  });
};

export const reminderClose = (conversationId: number) => {
  return new Promise((resolve, reject) => {
    http
      .delete(`v1/scheduled_jobs/${conversationId}/delete`)
      .then((response: any) => {
        if (response) {
          resolve('Reminder Closed successfully');
        }
      })
      .catch((error: any) => {
        reject(error.message);
      });
  });
};

export const sendingSolution = (conversationId: any) => {
  return new Promise((resolve, reject) => {
    const convo = {
      conversation_id: conversationId,
    };
    http
      .post('/v1/send_solution', convo)
      .then((response: any) => {
        if (response) {
          resolve('solution send successfully');
        }
      })
      .catch((error: any) => {
        reject(error.message);
      });
  });
};

export const sendingSolutiondt = (conversationId: any) => {
  return new Promise((resolve, reject) => {
    const convo = {
      conversation_id: conversationId,
    };
    http
      .post('/v1/send_solution_dt', convo)
      .then((response: any) => {
        if (response) {
          resolve('solution send successfully');
        }
      })
      .catch((error: any) => {
        reject(error.message);
      });
  });
};

export const sendingComment = (conversationId: any, comment: any) => {
  return new Promise((resolve, reject) => {
    const message = {
      cro_comments: comment,
    };

    http
      .put(`/v1/conversations/${conversationId}/add_comments`, message)
      .then((response: any) => {
        if (response) {
          resolve(response);
        }
      })
      .catch((error: any) => {
        reject(error.message);
      });
  });
};

export const sendingAmount = (conversationId: any, amount: any) => {
  return new Promise((resolve, reject) => {
    const message = {
      revenue: Number(amount),
    };
    http
      .put(`/v1/conversations/${conversationId}/update_conversation`, message)
      .then((response: any) => {
        if (response) {
          resolve(response);
        }
      })
      .catch((error: any) => {
        reject(error.message);
      });
  });
};
export const userFollowUp = (conversationId: any) => {
  return new Promise((resolve, reject) => {
    http
      .put(`/v1/conversations/${conversationId}/user_followup`)
      .then((response: any) => {
        if (response) {
          resolve(response);
        }
      })
      .catch((error: any) => {
        reject(error.message);
      });
  });
};

export const gobackMessagetype = (conversationId: any) => {
  return new Promise((resolve, reject) => {
    http
      .put(`/v1/conversations/${conversationId}/update_to_goback`)
      .then((response: any) => {
        if (response) {
          resolve('Back To Previous Status Successfully');
        }
      })
      .catch((err: any) => {
        if (err) {
          reject(err.message);
        }
      });
  });
};

export const closeCase = (conversationId: number) => {
  return new Promise((resolve, reject) => {
    http
      .put(`v1/conversations/${conversationId}/close`)
      .then((response: any) => {
        if (response) {
          resolve('Case Closed successfully');
        }
      })
      .catch((error: any) => {
        reject(error.message);
      });
  });
};

export const paymentMessage = (conversationId: number) => {
  return new Promise((resolve, reject) => {
    http
      .put(`v1/conversations/${conversationId}/send_payment_message`)
      .then((response: any) => {
        if (response) {
          resolve('Payment message sent successfully');
        }
      })
      .catch((error: any) => {
        reject(error.message);
      });
  });
};

export const consultationPaymentMessage = (conversationId: number) => {
  return new Promise((resolve, reject) => {
    http
      .put(`v1/conversations/${conversationId}/consultation_payment_message`)
      .then((response: any) => {
        if (response) {
          resolve('Payment message sent successfully');
        }
      })
      .catch((error: any) => {
        reject(error.message);
      });
  });
};

export const getPaymentStatus = (userId: number) => {
  return new Promise((resolve, reject) => {
    http
      .get(`/v1/users/${userId}/check_whether_paid`)
      .then((response: any) => {
        if (response) {
          resolve(response.message);
        }
      })
      .catch((error: any) => {
        reject(error.message);
      });
  });
};

export const postfollowup = (userId: number, followup: any, assignid: any) => {
  return new Promise((resolve, reject) => {
    const params = {followup_time: followup, assignee_id: assignid};
    http
      .put(`/v1/users/${userId}`, params)
      .then((response: any) => {
        if (response) {
          resolve(response);
        }
      })
      .catch((error: any) => {
        reject(error.message);
      });
  });
};

export {docStorage, sendMessage};
