import React, { Component } from 'react';
import { Header } from './../header/header';
import Sidebar from './../sidebar/sidebar';
import data from './../../samples.json';
import Prism from 'prismjs';
import { Globals } from '../../globals';
import axios from 'axios';

const samples = data.samples;
const bannerData = data.banner;
class MainContentSample extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isDemoActive: true, isSourceActive: false, isDescActive: false
    }
  }
  DemoToggle = () => {
    this.setState({ isDemoActive: true, isSourceActive: false, isDescActive: false });
  };
  SourceActive = () => {
    this.setState({ isDemoActive: false, isSourceActive: true, isDescActive: false });
  };
  DescActive = () => {
    this.setState({ isDemoActive: false, isSourceActive: false, isDescActive: true });
  };
  onResize() {
    this.setReportsHeight();
    this.updateTab();
    this.updateMobileOverlay();
  }
  ViewComponent = (componentName, toView) => {
    var SampleComponent = Globals.SampleComponents[componentName];
    return <SampleComponent content={toView} />
  }
  navigateNextOrPrev = (reportName, nextOrPrev) => {
    var previousOrNextSample = this.findSample(reportName, nextOrPrev);
    window.location.hash = `/report-viewer/${previousOrNextSample.routerPath}/`;
  }
  findSample(reportName, nextOrPrev) {
    var currentIndex = Object.values(samples).indexOf(samples.find(sample => sample.sampleName === reportName));
    currentIndex = nextOrPrev === 'next' ? (currentIndex === samples.length - 1 ? 0 : ++currentIndex) : nextOrPrev === 'previous' ? (currentIndex === 0 ? samples.length - 1 : --currentIndex) : 0;
    return samples[currentIndex];
  }
  previewUrl() {
    return window.location.href + `preview/`;
  }
  setReportsHeight() {
    var style = document.getElementById('reports-style');
    if (!style) {
      style = document.createElement('style');
      style.id = 'reports-style';
      document.body.appendChild(style);
    }
    style.textContent = `ej-sample{
            display: flex;
            overflow: hidden;
            min-height: 600px
          }
          #report-viewer {
            height: auto !important;
            width: 100% !important;
          }
          #report-viewer_viewerContainer {
            overflow-y: hidden;
            min-height: 600px;
            height: auto !important;
          }
          #report-viewer_viewerContainer .e-image, #report-viewer_loadingIndicator_WaitingPopup .e-text {
            top: 230px !important;
          }
          #report-viewer_loadingIndicator_WaitingPopup {
            min-height: 600px !important;
          }`;
  }
  componentDidUpdate() {
    this.setReportsHeight();
    window.addEventListener('resize', () => {
      this.onResize();
    });
  }

  updateTab() {
    let sourceTab = document.querySelector('.brs-tab.source-tab');
    let descTab = document.querySelector('.ej-nav-item.desc-tab');
    if (window.matchMedia('(max-width:850px)').matches) {
      $('#parentTab li:first-child a').tab = 'show';
      sourceTab.classList.add('e-hidden');
      // descTab.classList.add('e-hidden');
    } else {
      if (sourceTab.classList.contains('e-hidden')) {
        sourceTab.classList.remove('e-hidden');
        // descTab.classList.remove('e-hidden');
      }
    }
  }

  updateMobileOverlay() {
    let mobileOverlay = document.querySelector('.mobile-overlay');
    let mobileSideBar = document.querySelector('ej-sidebar');
    if (!window.matchMedia('(max-width:550px)').matches) {
      mobileSideBar.classList.remove('ej-toc-mobile-slide-left');
      mobileOverlay.classList.add('e-hidden');
    }
  }

  componentDidMount() {
    this.getSource();
    this.setReportsHeight();
  }
  getSource() {
    axios.get(`report-viewer/${this.props.report.routerPath}.js`).then(response => {
      var sourceData = response.data.toString().match(/(class.*{([^]*)BoldReportViewerComponent>)/g)[0].replace(/if.*[^{]/g, '').replace(/(render.*([\n\D]*)return \()/, 'render() {\n\t return (') + ")\n\t}\n}";
      sourceData = Prism.highlight(sourceData, Prism.languages.js)
      var sourceTabchildTabContainer = document.getElementById('childTabContainer');
      if (sourceTabchildTabContainer)
        sourceTabchildTabContainer.getElementsByClassName('js-content')[0].innerHTML = sourceData;
    })
  }
  render() {
    const componentName = this.props.report.sampleName.replace(/\s/g, '');
    const title = this.props.report.sampleName + ' | React Report Viewer';
    const titleWithBoldReports = (title.length < 45) ? title + ' | Bold Reports' : title;
    document.title = titleWithBoldReports;
    document.querySelector('meta[name="description"]').setAttribute('content', this.props.report.metaData.description);
    document.querySelector('meta[property="og:title"]').setAttribute('content', titleWithBoldReports);
    return (
      <div>
        <Header isViewer="true" />
        <div className={`ej-main-parent-content`}>
          <Sidebar onClick={this.DemoToggle.bind(this)} />
          <div className="ej-main-child-content">
            <div>
              <ej-maincontent>
                <div className="ej-main-body-content">
                  <div className="brs-sample-head">
                    <h1 className="brs-sample-title">{this.props.report.sampleName}</h1>
                    <p className="brs-sample-desc">{this.props.report.metaData.description}</p>
                  </div>
                  <div className="brs-sample-tabbar">
                    <div className="brs-tabs" id="parentTab" role="tablist">
                      <button type="button" className={`brs-tab${this.state.isDemoActive ? ' is-active' : ''}`} role="tab" aria-selected={this.state.isDemoActive} onClick={this.DemoToggle}>
                        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 13.5h11M4.5 11V7.5M8 11V4.5M11.5 11V6"/></svg>
                        <span>Demo</span>
                      </button>
                      <button type="button" className={`brs-tab source-tab${this.state.isSourceActive ? ' is-active' : ''}`} role="tab" aria-selected={this.state.isSourceActive} onClick={() => { this.SourceActive(); this.getSource(); }}>
                        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5.5 4.5 2 8l3.5 3.5M10.5 4.5 14 8l-3.5 3.5"/></svg>
                        <span>Source Code</span>
                      </button>
                    </div>
                    <div className="brs-sample-nav">
                      <div className="brs-sample-nav-group">
                        <button type="button" className="brs-icon-btn" aria-label="Previous sample" title="Previous Sample" onClick={this.navigateNextOrPrev.bind(this, this.props.report.sampleName, "previous")}>
                          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3.5 5.5 8l4.5 4.5"/></svg>
                        </button>
                        <button type="button" className="brs-icon-btn" aria-label="Next sample" title="Next Sample" onClick={this.navigateNextOrPrev.bind(this, this.props.report.sampleName, "next")}>
                          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5"/></svg>
                        </button>
                      </div>
                      <a className="brs-icon-btn brs-icon-btn-solo" href={this.previewUrl()} target="_blank" rel="noopener noreferrer" aria-label="Open sample in new tab" title="Open in New Window">
                        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M9.5 3h3.5v3.5M13 3 7.5 8.5M12.5 9v3.5a1 1 0 0 1-1 1h-8a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1H7"/></svg>
                      </a>
                    </div>
                  </div>
                  <div className="brs-sample-panel">
                    <div className="tab-content ej-tab-content" id="parentTabContent">
                      <div className={`tab-pane ej-tab-pane ${this.state.isDemoActive ? "active" : ""}`} id="demo" role="tabpanel" >
                        <ej-sample>
                          {this.ViewComponent(componentName)}
                        </ej-sample>
                      </div>
                      <div className={`tab-pane ${this.state.isSourceActive ? "active" : ""}`} id="source" role="tabpanel">
                        <div id="childTabContainer">
                          <div className="tab-content ej-tab-content" id="childTabContent">
                            <div className={`tab-pane ej-tab-pane js-content show ${this.state.isSourceActive ? "active" : ""}`} id="js" role="tabpanel"></div>
                            {/* <div className="tab-pane ej-tab-pane html-content" id="html" role="tabpanel"></div> */}
                          </div>
                          <ul className="nav ej-nav-header" id="childtTab" role="tablist">
                            <li className="ej-nav-item">
                              <a className="active js-header " data-bs-toggle="tab" role="tab" aria-selected="true">{this.props.report.routerPath + ".js"}</a>
                            </li>
                            {/* <li className="ej-nav-item">
                          <a className="html-header" href="#html" data-bs-toggle="tab" role="tab" aria-selected="false"></a>
                        </li> */}
                          </ul>
                        </div>
                      </div>
                      {/*<div className={`tab-pane ej-tab-pane ${this.state.isDescActive ? "active" : ""}`} id="ej-description" role="tabpanel">
                        {this.ViewComponent(componentName, "desc")}
                      </div>*/}
                    </div>
                  </div>
                </div>
              </ej-maincontent>
            </div>
            <div className="brs-sample-rest">
            {/* Description section */}
            <div>
              <div className={`tab-pane ej-tab-pane ${this.state.isDescActive ? "active" : ""}`} id="ej-description" role="tabpanel">
                {this.ViewComponent(componentName, "desc")}
              </div>
            </div>
            {/* Banner section */}
            <div id="footer-banner">
              <div className="banner-content">
                <h2 className="banner-title">{bannerData.text}</h2>
                <ul className="banner-features">
                  <li className="banner-feature">
                    <span className="banner-check">&#10003;</span>
                    <span>{bannerData.features[0]}</span>
                  </li>
                  <li className="banner-feature">
                    <span className="banner-check">&#10003;</span>
                    <span>{bannerData.features[1]}</span>
                  </li>
                  <li className="banner-feature">
                    <span className="banner-check">&#10003;</span>
                    <span>{bannerData.features[2]}</span>
                  </li>
                </ul>
                <a className="banner-cta" target="_blank" href={bannerData.freeTrialUrl} rel="noreferrer">
                  Start Your Free Trial
                </a>
              </div>
            </div>
            </div>
            <div className="ej-footer-host">
            {/* Footer section */}
            <div className="ej-lp-footer">
              <div className="ej-lp-footer-links">
              <a href="https://help.boldreports.com/embedded-reporting/react-reporting/" target="_blank">
                  Documentation
              </a>
              <a href="https://www.boldreports.com/blog" target="_blank">
                  Blog
              </a>
              <a href="https://support.boldreports.com/support/tickets/create" target="_blank">
                  Support
              </a>
              <a href="https://www.boldreports.com/feedback" target="_blank">
                  Feedback
              </a>
              <a href="https://support.boldreports.com/" target="_blank">
                Knowledge Base
              </a>
              <a href="https://www.boldreports.com/learn" target="_blank">
                Learning Center
              </a>
              <a href="https://www.boldreports.com/free-tools/" target="_blank">
                Free Tools
              </a>
              </div>
              <div className="ej-lp-footer-copyright">Copyright © 2001 - {data.copyrightYear} Syncfusion Inc.</div>
            </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

class MainContentPreview extends Component {
  ViewComponent = (componentName) => {
    var SampleComponent = Globals.SampleComponents[componentName];
    return <SampleComponent />
  }
  componentDidUpdate() {
    window.addEventListener('resize', () => {
      this.setReportsHeight();
    });
  }
  setReportsHeight() {
    if (this.isExternalParameter()) {
      var style = document.getElementById('reports-style');
      if (!style) {
        style = document.createElement('style');
        style.id = 'reports-style';
        document.body.appendChild(style);
      }
      style.textContent = `ej-sample{
              display:block;
              overflow: hidden;
              height: ${window.innerHeight -
        (document.getElementById('previewContainer').getBoundingClientRect().top - document.body.getBoundingClientRect().top)}px
            }`;
      document.getElementById('report-viewer').style.height = `${window.innerHeight -
        (document.getElementById('previewContainer').getBoundingClientRect().top - document.body.getBoundingClientRect().top)}px`;
      document.getElementById('report-viewer').style.width = `100%`;
    }
  }
  isExternalParameter() {
    const externalParameterSamples = [
      '/external-parameter-report',
      '/multi-language-report'
    ];
    return externalParameterSamples.some(path => location.href.includes(path)) && location.href.includes('/preview');
  }
  componentDidMount() {
    this.setReportsHeight();
  }
  render() {
    const componentName = this.props.report.sampleName.replace(/\s/g, '');
    const title = this.props.report.sampleName + ' | Preview | React Report Viewer';
    const titleWithBoldReports = (title.length < 45) ? title + ' | Bold Reports' : title;
    document.title = titleWithBoldReports;
    document.querySelector('meta[name="description"]').setAttribute('content',  'The React Bold Report Viewer allows the end-users to visualize the ' + this.props.report.sampleName + ' report in browsers.');
    document.querySelector('meta[property="og:title"]').setAttribute('content', titleWithBoldReports);
    return (
      <div>
        <Header isPreview="true"/>
        <div className="ej-main-parent-content">
          <div id="previewContainer">
            {this.ViewComponent(componentName)}
          </div>
        </div>
      </div>
    )
  }
}

export { MainContentSample, MainContentPreview };
