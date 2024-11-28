import React from "react";
import "./Messages.scss";
import { Link } from "react-router-dom";

const Messages = () => {
  const currentUser = {
    id: 1,
    username: "Jodu",
    isSeller: true,
  };
  const message = `Lorem ipsum dolor sit amet consectetur adipisicing elit. Sed et a, assumenda eveniet voluptatem, eum perspiciatis hic laboriosam distinctio soluta repellat consequatur aut totam in ullam mollitia obcaecati repellendus! Asperiores!`;

  return (
    <div className="messages">
      <div className="container">
        <div className="title">
          <h1>Messages</h1>
        </div>
        <table>
          <tr>
            <th>Buyer</th>
            <th>Last Message</th>
            <th>Date</th>
            {/* {<th>{currentUser.isSeller? "Buyer" : "Seller"}</th>} */}
            <th>Action</th>
          </tr>

          <tr className="active">
            <td>JoduModu</td>
            <td><Link to='/message/124' className="link">{message.substring(0, 100)}...</Link></td>
            <td>1 day ago</td>
            <td>
              <button>Mark As Read</button>
            </td>
          </tr>

          <tr className="active">
            <td>JoduModu</td>
            <td><Link to='/message/124' className="link">{message.substring(0, 100)}...</Link></td>
            <td>1 day ago</td>
            <td>
              <button>Mark As Read</button>
            </td>
          </tr>

          <tr>
            <td>JoduModu</td>
            <td>{message.substring(0, 100)}...</td>
            <td>1 day ago</td>
            {/* <td>
              <button>Mark As Read</button>
            </td> */}
          </tr>

          <tr>
            <td>JoduModu</td>
            <td>{message.substring(0, 100)}...</td>
            <td>1 day ago</td>
            {/* <td>
              <button>Mark As Read</button>
            </td> */}
          </tr>


          
        </table>
      </div>
    </div>
  );
};

export default Messages;
