import React, { Component } from 'react';
import data from '../../samples.json';
import { Link } from 'react-router-dom';
const samples = data.samples;

class Sidebar extends Component {
    onHomeClick() {
        var homePageUrl = window.location.origin.indexOf('demos.boldreports.com') !== -1 ? '/home/' : '/';
        window.location.href = window.location.origin + homePageUrl + 'react.html';
    }
    tocSelection(routerPath) {
        var currentLocation = document.location.href;
        return currentLocation.includes(routerPath) ? 'toc-selected' : '';
    }
    componentDidUpdate() {
        document.getElementsByClassName('toc-selected')[0].focus();
    }
    render() {
        return (
            <ej-Sidebar class="ej-custom-sidebar brs-sidebar-scroll">
                <div className="ej-sidebar-content">
                    <button type="button" className="brs-home" onClick={this.onHomeClick} aria-label="Home">
                        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.2 1 7.1l.9 1.1 1.1-.9V14.5h4V10.5h2v4h4V7.3l1.1.9.9-1.1L8 1.2Z"/></svg>
                        <span>Home</span>
                    </button>
                    <div className="ej-sb-toc">
                        {samples.map((sample, index) => (
                            <div data-uid={index} key={index} onClick={this.props.onClick} className={`ej-sb-toc-card ${this.tocSelection(sample.routerPath)} `} tabIndex={-1}>
                                <Link to={`/${sample.basePath}/${sample.routerPath}/`} className="ej-sb-toc-card-link">
                                    <div className={sample.imageDetails.isLandscape ? "ej-landscape-img" : "ej-portrait-img"} style={{ backgroundPositionY: `-${sample.imageDetails.isLandscape ? sample.imageDetails.index * 70 : sample.imageDetails.index * 120}px` }}></div>
                                    <div className="ej-sb-toc-title">{sample.sampleName}</div>
                                </Link>
                                {
                                    (sample.status !== undefined && sample.status !== null && (sample.status.toLowerCase() === "updated" || sample.status.toLowerCase() === "new")) ? <span className={`${sample.imageDetails.isLandscape ? 'ej-landscape ' : 'ej-portrait'} ej-status-label ${'ej-' + sample.status.toLowerCase()}`}>{sample.status}</span> : ''
                                }
                            </div>
                        ))}
                    </div>
                </div>
            </ej-Sidebar>
        );
    }
}

export default Sidebar;