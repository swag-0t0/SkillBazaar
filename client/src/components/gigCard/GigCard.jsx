import React from 'react'
import './GigCard.scss';
import { Link } from 'react-router-dom'

const GigCard = ({item}) => {
  return (
    <Link to="/gig/123" className='link'>

    <div className='gigCard'>
        <img src={item.img} alt="" />
        <div className="info">
            <div className="user">
                <img src={item.profile_picture} alt="" />
                <span>{item.username}</span>
            </div>
            <p>{item.desc}</p>
            <div className="star">
                 <span>&#9733;</span>
                 <span>{item.star}</span>
            </div>
        </div>
        <div className="details">
           <span className='heart'>&#x2764;</span>
            <div className="price">
            <span>starting at</span>
            <h2>&#x09F3; {item.price}</h2>
            </div>
        </div>
    </div>
    </Link>
  )
}

export default GigCard