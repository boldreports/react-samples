import React, { Component } from 'react';
import data from './../../samples.json';
import brandLogo from './../../assets/brand/bold-reports-logo-color.svg';
const otherPlatforms = data.otherPlatforms;
const FRAMEWORK_PREFIX = { '': 'aspnet-core/', blazor: 'blazor/', angular: 'angular/#/', react: 'react/#/', javascript: 'javascript/#/' };

function getHref(slug) {
    const isLocal = !window.location.hostname.includes('boldreports.com');
    return isLocal ? (slug === '' ? '/' : `/${slug}.html`) : (slug === '' ? '/home/' : `/home/${slug}.html`);
}

function computeFrameworkHref(slug, loc = window.location) {
    const hosted = (loc.hostname || '').includes('boldreports.com') ||
        /^\/(aspnet-core|blazor|angular|react|javascript)(\/|$)/i.test(loc.pathname || '');
    const source = (loc.hash || '').replace(/^#\/?/, '') + ' ' + (loc.pathname || '') + (loc.search || '');
    const m = source.match(/(report-viewer|report-designer|report-writer)(\/[^?#\s]*)?(\?[^#\s]*)?/);
    if (!hosted || !m) {
        return getHref(slug);
    }
    const path = (m[1] + (m[2] || '')).replace(/\/+$/, '') + '/';
    const query = m[3] || '';
    if (path.indexOf('report-writer') === 0 && ['angular', 'react', 'javascript'].indexOf(slug) !== -1) {
        return getHref(slug);
    }
    // JavaScript serves its report designer as a separate page, not a #/ route.
    if (slug === 'javascript' && path.indexOf('report-designer') === 0) {
        return '/javascript/' + path + query;
    }
    return '/' + FRAMEWORK_PREFIX[slug] + path + query;
}

function loadTrackingScript() {
    var script = document.createElement('script');
    script.src = 'https://cdn.boldreports.com/website/js/tracking.js?v=' + new Date().getTime();
    script.async = true;
    document.head.appendChild(script);
}
class Header extends Component {
    dropdownContainer = React.createRef();
    state = {
        open: false,
    };
    handleButtonClick = () => {
        this.setState((state) => {
            return {
                open: !state.open,
            };
        });
    };
    humbergerClick = () => {
        if (window.matchMedia('(max-width:550px)').matches) {
            let mobileOverlay = document.querySelector('.mobile-overlay');
            let mobileSideBar = document.querySelector('ej-sidebar');
            if (mobileSideBar.classList.contains('ej-toc-mobile-slide-left')) {
                mobileSideBar.classList.remove('ej-toc-mobile-slide-left');
                mobileOverlay.classList.add('e-hidden');
            } else {
                mobileSideBar.classList.add('ej-toc-mobile-slide-left');
                mobileOverlay.classList.remove('e-hidden');
            }
        } else {
            let element = document.getElementsByClassName("ej-main-parent-content")[0];
            element.className = !element.className.includes("ej-toc-slide-left") ? element.className + " ej-toc-slide-left" : element.className.replace("ej-toc-slide-left", "");
        }
    }
    getRouterPath(curPlatform, targetplatform, sampleName) {
        curPlatform = curPlatform.toLowerCase();
        targetplatform = targetplatform.toLowerCase();
        const samePath = (curPlatform.indexOf('asp') === -1 && targetplatform.indexOf('asp') === -1 && targetplatform.indexOf('blazor') === -1) ||
            (curPlatform.indexOf('asp') >= 0 && targetplatform.indexOf('asp') >= 0);
        if (samePath) {
            return sampleName;
        } else {
            return sampleName.split(/(?=[A-Z])/).map((name) => {
                return name.toLowerCase();
            }).join('-');
        }
    }
    platformSwitcher(e) {
        if (e.target.tagName == 'A') {
            let targetPlatform = e.target.innerText.trim();
            let routerData = getRouterData(window.location.hash.replace('#/', ''));
            let platformBasePath;
            let platformSamplePath;
            const sampleName = routerData.reportRouterPath ? routerData.reportRouterPath : routerData.reportBasePath;
            if (routerData.reportRouterPath) {
                platformBasePath = this.getRouterPath(data.platform, targetPlatform, routerData.reportBasePath);
            }
            platformSamplePath = this.getRouterPath(data.platform, targetPlatform, sampleName);
            const reportPath = routerData.reportRouterPath ? (platformBasePath + '/' + platformSamplePath) : platformSamplePath;
            window.open(location.origin + "/" + data.otherPlatforms[targetPlatform] + reportPath, '_self');
        }
    }
    componentDidMount() {
        document.addEventListener("mousedown", this.handleClickOutside);
        window.addEventListener("hashchange", this.handleRouteChange);
        loadTrackingScript();
    }
    componentWillUnmount() {
        document.removeEventListener("mousedown", this.handleClickOutside);
        window.removeEventListener("hashchange", this.handleRouteChange);
    }
    handleRouteChange = () => {
        this.forceUpdate();
    };
    handleClickOutside = (event) => {
        if (
            this.dropdownContainer.current &&
            !this.dropdownContainer.current.contains(event.target)
        ) {
            this.setState({
                open: false,
            });
        }
    };
    render() {
        const showFrameworkTabs = this.props.isViewer || this.props.isPreview || this.props.isDesigner;
        const isDesignerHeader = this.props.isDesigner || (!this.props.isViewer && !this.props.isPreview);
        return (
            <header className={`brs-header${isDesignerHeader ? ' designer-header' : ''}`}>
                <div className="brs-header-inner">
                    <div className="brs-header-left">
                        {this.props.isViewer ?
                            <button className="brs-hamburger" type="button" aria-label="Toggle sample list" onClick={this.humbergerClick}>
                                <span className="brs-hamburger-bars" aria-hidden="true"></span>
                            </button> : ''}
                        <a className="brs-logo" href="https://www.boldreports.com/" target="_blank" rel="noopener" aria-label="Bold Reports home">
                            <img src={brandLogo} alt="Bold Reports by Syncfusion" />
                        </a>
                        {showFrameworkTabs ?
                            <nav className="brs-nav" aria-label="Framework selector">
                                <h1 className="brs-nav-label">Frameworks</h1>
                                <div className="brs-nav-list" ref={this.dropdownContainer}>
                                    {Object.keys(otherPlatforms).map((name, index) => {
                                        const platformSlug = name === 'JavaScript' ? 'javascript'
                                            : name === 'ASP.NET Core' ? ''
                                            : name.toLowerCase();
                                        const href = computeFrameworkHref(platformSlug);
                                        const isActive = name === data.platform;
                                        return (
                                            <a
                                                key={index}
                                                href={isActive ? undefined : href}
                                                className={`brs-nav-link${isActive ? ' is-active' : ''}`}
                                                aria-current={isActive ? 'page' : undefined}
                                            >
                                                {name}
                                            </a>
                                        );
                                    })}
                                </div>
                            </nav> :
                            ''}
                    </div>
                    <div className="brs-actions">
                        {/* We hided this element as per management instruction  */}
                        {/* <a className="brs-btn brs-btn-outline" href="https://www.boldreports.com/schedule-free-demo" target="_blank" rel="noopener">Schedule Free Demo</a> */}
                        <a className="brs-btn brs-btn-outline" href="https://www.boldreports.com/pricing/" target="_blank" rel="noopener">Pricing</a>
                        <a className="brs-btn brs-btn-primary" href={data.banner.freeTrialUrl} target="_blank" rel="noopener">Try it Free</a>
                    </div>
                </div>
            </header>
        );
    }
}

export { Header };

function getRouterData(path, basePathIndex = 0, routerPathIndex = 1) {
    const modifiedUrl = path.indexOf('?') !== -1 ? path.substring(0, path.indexOf('?')) : path;
    const spilttedUrl = modifiedUrl.split('/');
    const reportBasePath = spilttedUrl[basePathIndex];
    const reportRouterPath = spilttedUrl[routerPathIndex] ? spilttedUrl[routerPathIndex] : '';
    return { reportBasePath: reportBasePath, reportRouterPath: reportRouterPath };
}
