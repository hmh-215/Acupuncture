/**
 * UIView.js
 * Quản lý toàn bộ giao diện DOM, bảng điều khiển 2 Chế độ và tương tác người dùng:
 * - Chế độ 1: Động Học Cử Động (Chủ vận, Đối vận, Hiệp đồng, Ổn định)
 * - Chế độ 2: Trị Liệu & Chuỗi Kinh Cân (Bệnh lý cơ đau, Chuỗi cơ cân, Huyệt vị 3D)
 * - Điều khiển 2 hệ giải phẫu cốt lõi: Hệ Cơ & Hệ Thần Kinh
 */
export class UIView {
  constructor(movementVM, sceneVM, appVM) {
    this.movementVM = movementVM;
    this.sceneVM = sceneVM;
    this.appVM = appVM;

    this.currentShotIndex = 0;
    this.currentLecture = null;
    this.autoNextShot = true;

    this._cacheElements();
    this._bindToViewModels();
    this._setupEventListeners();
    this._initLectures();
    this._switchMode('kinematics');
    this._initPortraitLayout();
  }

  _cacheElements() {
    this.els = {
      // Menu Điều Hướng Cấp Cao (Mục 1: 3D & Mục 2: Video)
      brandLogo: document.getElementById('brand-logo'),
      navBtn3D: document.getElementById('nav-btn-3d'),
      navBtnVideo: document.getElementById('nav-btn-video'),
      section3DModel: document.getElementById('section-3d-model'),
      sectionVideoLectures: document.getElementById('section-video-lectures'),

      // Mode Dropdown Selector & Chuyển Tab 3 Chế độ (trong Mục 1: Mô hình 3D)
      modeDropdownWrapper: document.getElementById('mode-dropdown-wrapper'),
      modeDropdownTrigger: document.getElementById('mode-dropdown-trigger'),
      modeDropdownLabel: document.getElementById('mode-dropdown-label'),
      modeDropdownMenu: document.getElementById('mode-dropdown-menu'),
      tabModeKinematics: document.getElementById('tab-mode-kinematics'),
      tabModeAcupoints: document.getElementById('tab-mode-acupoints'),
      tabModeTherapy: document.getElementById('tab-mode-therapy'),
      tabModeMovement: document.getElementById('tab-mode-kinematics'), // fallback
      tabModeAcupuncture: document.getElementById('tab-mode-therapy'), // fallback
      mode1Container: document.getElementById('mode-1-container'),
      mode2Container: document.getElementById('mode-2-container'),
      mode3Container: document.getElementById('mode-3-container'),

      // Floating Viewport Legend Card (Chế độ 1)
      viewportLegendCard: document.getElementById('viewport-legend-card'),
      viewportLegendItems: document.querySelectorAll('#viewport-legend-card .viewport-legend-item'),

      // Floating Viewport Legend Card (Chế độ 2: Bản đồ huyệt đạo)
      viewportLegendAcupoints: document.getElementById('viewport-legend-acupoints'),

      // Floating Viewport Legend Card (Chế độ 3: Trị liệu chuỗi kinh cân)
      viewportLegendTherapy: document.getElementById('viewport-legend-therapy'),
      viewportLegendTherapyItems: document.querySelectorAll('.legend-item-therapy'),

      // Chế độ 1: Cử động mẫu
      movementSelect: document.getElementById('movement-select'),
      searchInput: document.getElementById('search-input'),
      movementInfo: document.getElementById('movement-info'),
      movementDesc: document.getElementById('movement-desc'),
      movementPlane: document.getElementById('movement-plane'),
      movementRom: document.getElementById('movement-rom'),
      movementPhases: document.getElementById('movement-phases'),
      movementPlayer: document.getElementById('movement-player'),
      movementPlayBtn: document.getElementById('movement-play-btn'),
      movementProgress: document.getElementById('movement-progress'),
      stageTitle: document.getElementById('stage-title'),
      playerPhase: document.getElementById('player-phase'),
      phaseTrack: document.getElementById('phase-track'),
      movementBrowser: document.getElementById('movement-browser'),
      movementList: document.getElementById('movement-list'),
      btnChangeMovement: document.getElementById('btn-change-movement'),
      portraitToggleLabel: document.getElementById('portrait-toggle-label'),
      movementViews: document.getElementById('movement-views'),
      currentFilterBadge: document.getElementById('current-filter-badge'),
      movementSearchBox: document.getElementById('movement-search-box'),
      btnClearSearch: document.getElementById('btn-clear-search'),
      searchResultsDropdown: document.getElementById('search-results-dropdown'),
      searchResultsCount: document.getElementById('search-results-count'),
      searchResultsList: document.getElementById('search-results-list'),
      muscleList: document.getElementById('muscle-list'),

      // Chế độ 2: Bản đồ 80 Huyệt Đạo Toàn Thân
      searchAcupointInput: document.getElementById('search-acupoint-input'),
      regionPills: document.querySelectorAll('.region-pill'),
      lblActiveAcupointCount: document.getElementById('lbl-active-acupoint-count'),
      acupointMapList: document.getElementById('acupoint-map-list'),
      mapAcupointDetailCard: document.getElementById('map-acupoint-detail-card'),
      mapDetailCode: document.getElementById('map-detail-code'),
      mapDetailName: document.getElementById('map-detail-name'),
      mapDetailHan: document.getElementById('map-detail-han'),
      mapDetailMeridian: document.getElementById('map-detail-meridian'),
      mapDetailLocation: document.getElementById('map-detail-location'),
      mapDetailDepth: document.getElementById('map-detail-depth'),
      mapDetailDeqi: document.getElementById('map-detail-deqi'),
      mapDetailIndications: document.getElementById('map-detail-indications'),
      mapDetailSafety: document.getElementById('map-detail-safety'),
      btnCloseMapDetail: document.getElementById('btn-close-map-detail'),
      btnShowAllAcupointsM2: document.getElementById('btn-show-all-acupoints-m2'),

      // Chế độ 3: Bệnh lý cơ đau & Chuỗi kinh cân trị liệu
      chainSelect: document.getElementById('chain-select'),
      chainInfo: document.getElementById('chain-info'),
      chainMyofascial: document.getElementById('chain-myofascial'),
      chainMeridian: document.getElementById('chain-meridian'),
      chainBiomechanics: document.getElementById('chain-biomechanics'),
      chainProtocol: document.getElementById('chain-protocol'),
      chainAcupointSection: document.getElementById('chain-acupoint-section'),
      chainAcupointsList: document.getElementById('chain-acupoints-list'),
      acupointDetailCard: document.getElementById('acupoint-detail-card'),
      btnCloseChainAcupoint: document.getElementById('btn-close-chain-acupoint'),
      btnShowAllAcupointsM3: document.getElementById('btn-show-all-acupoints-m3'),
      acupointDetailTitle: document.getElementById('acupoint-detail-title'),
      acupointDetailLoc: document.getElementById('acupoint-detail-loc'),
      acupointDetailDepth: document.getElementById('acupoint-detail-depth'),
      acupointDetailDeqi: document.getElementById('acupoint-detail-deqi'),
      acupointDetailSafety: document.getElementById('acupoint-detail-safety'),

      // Thẻ chi tiết cơ (khi click vào cơ trên 3D hoặc trong danh sách)
      muscleDetailCard: document.getElementById('muscle-detail-card'),
      detailMuscleName: document.getElementById('detail-muscle-name'),
      detailMuscleLatin: document.getElementById('detail-muscle-latin'),
      detailOrigin: document.getElementById('detail-origin'),
      detailInsertion: document.getElementById('detail-insertion'),
      detailAction: document.getElementById('detail-action'),
      detailInnervation: document.getElementById('detail-innervation'),
      detailBlood: document.getElementById('detail-blood'),
      detailAcupoints: document.getElementById('detail-acupoints'),
      btnCloseDetail: document.getElementById('btn-close-detail'),

      // Toggle & Sliders 2 hệ cốt lõi
      cardControlMuscle: document.getElementById('card-control-muscle'),
      toggleMuscles: document.getElementById('toggle-muscles'),
      sliderMuscleOpacity: document.getElementById('slider-muscle-opacity'),
      valMuscleOpacity: document.getElementById('val-muscle-opacity'),

      cardControlNervous: document.getElementById('card-control-nervous'),
      toggleNervous: document.getElementById('toggle-nervous'),
      sliderNervousOpacity: document.getElementById('slider-nervous-opacity'),
      valNervousOpacity: document.getElementById('val-nervous-opacity'),

      loadingOverlay: document.getElementById('loading-overlay'),
      threeContainer: document.getElementById('three-container'),

      // Mobile Portrait Toggle & 1/3 Bottom Popup
      portraitPanelToggleBtn: document.getElementById('portrait-panel-toggle'),
      portraitPopup: document.getElementById('portrait-detail-popup'),
      portraitPopupBadge: document.getElementById('portrait-popup-badge'),
      portraitPopupTitle: document.getElementById('portrait-popup-title'),
      portraitPopupSub: document.getElementById('portrait-popup-sub'),
      portraitPopupContent: document.getElementById('portrait-popup-content'),
      portraitPopupClose: document.getElementById('portrait-popup-close'),

      // Mục 3: Trợ giúp & Cẩm nang điều hướng
      navBtnHelp: document.getElementById('nav-btn-help'),
      sectionHelp: document.getElementById('section-help'),
      btnHelpGo3D: document.getElementById('btn-help-go-3d'),
      btnHelpGoVideo: document.getElementById('btn-help-go-video'),

      // Mục 2: Video Player & Danh Sách Bài Giảng Theo Chương
      videoActiveBadge: document.getElementById('video-active-badge'),
      videoActiveTitle: document.getElementById('video-active-title'),
      videoActiveDuration: document.getElementById('video-active-duration'),
      videoActiveStatus: document.getElementById('video-active-status'),
      videoScreenContainer: document.getElementById('video-screen-container'),
      videoPlaceholderScreen: document.getElementById('video-placeholder-screen'),
      placeholderHeading: document.getElementById('placeholder-heading'),
      placeholderSub: document.getElementById('placeholder-sub'),
      btnPlayPlaceholder: document.getElementById('btn-play-placeholder'),
      ctrlPlayPause: document.getElementById('ctrl-play-pause'),
      ctrlTimelineProgress: document.getElementById('ctrl-timeline-progress'),
      ctrlTimeDisplay: document.getElementById('ctrl-time-display'),
      vtabSummaryText: document.getElementById('vtab-summary-text'),
      vtabShotsList: document.getElementById('vtab-shots-list'),
      vtabTranscriptText: document.getElementById('vtab-transcript-text'),
      playlistItemsList: document.getElementById('playlist-items-list'),
      playlistSearchInput: document.getElementById('playlist-search-input'),

      // HTML5 Video Player & Shots Bar
      html5VideoPlayer: document.getElementById('html5-video-player'),
      videoShotsBar: document.getElementById('video-shots-bar'),
      videoShotActiveLabel: document.getElementById('video-shot-active-label'),
      videoShotsButtonsRow: document.getElementById('video-shots-buttons-row'),
      videoPlayerToolbar: document.getElementById('video-player-toolbar'),
      btnPrevShot: document.getElementById('btn-prev-shot'),
      btnNextShot: document.getElementById('btn-next-shot'),
      chkAutoNext: document.getElementById('chk-auto-next'),
      vtoolbarShotInfo: document.getElementById('vtoolbar-shot-info'),

      // Sidebar Tabs & Realtime Transcript Elements
      btnStabRealtime: document.getElementById('btn-stab-realtime'),
      btnStabPlaylist: document.getElementById('btn-stab-playlist'),
      panelRealtimeTranscript: document.getElementById('panel-realtime-transcript'),
      panelChapterPlaylist: document.getElementById('panel-chapter-playlist'),
      rtCurrentShotTitle: document.getElementById('rt-current-shot-title'),
      rtSyncBadge: document.getElementById('rt-sync-badge'),
      chkRtAutoScroll: document.getElementById('chk-rt-autoscroll'),
      rtCurrentTimeBadge: document.getElementById('rt-current-time-badge'),
      rtSearchInput: document.getElementById('rt-search-input'),
      rtCuesList: document.getElementById('rt-cues-list'),

      // Live Subtitle Karaoke Box Elements
      rtLiveSubtitleBox: document.getElementById('rt-live-subtitle-box'),
      rtSubtitleCueCode: document.getElementById('rt-subtitle-cue-code'),
      rtSubtitleDisplayText: document.getElementById('rt-subtitle-display-text'),
      rtSubtitleProgressFill: document.getElementById('rt-subtitle-progress-fill')
    };
  }

  _bindToViewModels() {
    // Chế độ 1: Cử động
    if (this.movementVM) {
      this.movementVM.on('selectedMovement', m => this._renderMovementInfo(m));
      this.movementVM.on('activeMuscles', muscles => this._renderMuscleList(muscles));
      this.movementVM.on('selectedMuscleDetail', detail => this._renderMuscleDetail(detail));
      this.movementVM.on('filterRole', role => this._updateFilterButtons(role));
      this.movementVM.on('movementProgress', t => this._syncMovementProgress(t));
    }

    // Chế độ 2: Bản đồ 80 Huyệt Đạo Toàn Thân
    if (this.appVM && this.appVM.acupointMapVM) {
      this.appVM.acupointMapVM.on('activeAcupoints', points => this._renderAcupointMapList(points));
      this.appVM.acupointMapVM.on('selectedAcupoint', pt => this._renderMapAcupointDetail(pt));
      this.appVM.acupointMapVM.on('selectedRegion', region => this._updateRegionPills(region));
    }

    // Chế độ 3: Châm cứu & Chuỗi cơ cân trị liệu
    if (this.appVM && this.appVM.acupunctureVM) {
      this.appVM.acupunctureVM.on('selectedChain', chain => this._renderChainInfo(chain));
      this.appVM.acupunctureVM.on('selectedAcupoint', pt => this._renderAcupointDetail(pt));
      this.appVM.acupunctureVM.on('selectedRoleFilter', role => {
        if (this.els.viewportLegendTherapyItems) {
          this.els.viewportLegendTherapyItems.forEach(item => {
            if (role !== 'all' && item.dataset.therapyRole === role) {
              item.classList.add('active');
            } else {
              item.classList.remove('active');
            }
          });
        }
      });
    }

    // Ứng dụng chung
    if (this.appVM) {
      this.appVM.on('isLoading', loading => this._toggleLoading(loading));
      this.appVM.on('error', err => this._showError(err));
      this.appVM.on('dataLoaded', () => {
        this._populateMovementDropdown();
        this._populateChainDropdown();
        if (this.appVM.acupointMapVM) {
          this._renderAcupointMapList(this.appVM.acupointMapVM.state.activeAcupoints);
        }
      });

      if (this.appVM.state.dataLoaded) {
        this._populateMovementDropdown();
        this._populateChainDropdown();
        if (this.appVM.acupointMapVM) {
          this._renderAcupointMapList(this.appVM.acupointMapVM.state.activeAcupoints);
        }
      }
    }
  }

  _setupEventListeners() {
    // Menu Điều Hướng Cấp Cao (Mục 1: Mô Hình 3D vs Mục 2: Video Thuyết Minh Bài Giảng)
    if (this.els.brandLogo) {
      this.els.brandLogo.addEventListener('click', (e) => {
        e.preventDefault();
        this.switchTopSection('section-3d-model');
      });
    }
    if (this.els.navBtn3D) {
      this.els.navBtn3D.addEventListener('click', () => this.switchTopSection('section-3d-model'));
    }
    if (this.els.navBtnVideo) {
      this.els.navBtnVideo.addEventListener('click', () => this.switchTopSection('section-video-lectures'));
    }
    if (this.els.navBtnHelp) {
      this.els.navBtnHelp.addEventListener('click', () => this.switchTopSection('section-help'));
    }
    if (this.els.btnHelpGo3D) {
      this.els.btnHelpGo3D.addEventListener('click', () => this.switchTopSection('section-3d-model'));
    }
    if (this.els.btnHelpGoVideo) {
      this.els.btnHelpGoVideo.addEventListener('click', () => this.switchTopSection('section-video-lectures'));
    }

    // Thanh Dropdown chọn 3 chế độ (trên cùng cột thông tin bên phải)
    if (this.els.modeDropdownTrigger && this.els.modeDropdownWrapper) {
      this.els.modeDropdownTrigger.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = this.els.modeDropdownWrapper.classList.toggle('drop-open');
        this.els.modeDropdownTrigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });

      document.addEventListener('click', (e) => {
        if (this.els.modeDropdownWrapper && !this.els.modeDropdownWrapper.contains(e.target)) {
          this.els.modeDropdownWrapper.classList.remove('drop-open');
          if (this.els.modeDropdownTrigger) {
            this.els.modeDropdownTrigger.setAttribute('aria-expanded', 'false');
          }
        }
      });
    }

    const closeModeDropdown = () => {
      if (this.els.modeDropdownWrapper) {
        this.els.modeDropdownWrapper.classList.remove('drop-open');
      }
      if (this.els.modeDropdownTrigger) {
        this.els.modeDropdownTrigger.setAttribute('aria-expanded', 'false');
      }
    };

    // Chuyển Tab 3 Chế độ (trong Mục 1: Mô hình 3D)
    if (this.els.tabModeKinematics) {
      this.els.tabModeKinematics.addEventListener('click', () => {
        this.switchTopSection('section-3d-model');
        this._switchMode('kinematics');
        closeModeDropdown();
      });
    }
    if (this.els.tabModeAcupoints) {
      this.els.tabModeAcupoints.addEventListener('click', () => {
        this.switchTopSection('section-3d-model');
        this._switchMode('acupoints');
        closeModeDropdown();
      });
    }
    if (this.els.tabModeTherapy) {
      this.els.tabModeTherapy.addEventListener('click', () => {
        this.switchTopSection('section-3d-model');
        this._switchMode('therapy');
        closeModeDropdown();
      });
    }
    if (this.els.tabModeMovement && this.els.tabModeMovement !== this.els.tabModeKinematics) {
      this.els.tabModeMovement.addEventListener('click', () => {
        this._switchMode('kinematics');
        closeModeDropdown();
      });
    }
    if (this.els.tabModeAcupuncture && this.els.tabModeAcupuncture !== this.els.tabModeTherapy) {
      this.els.tabModeAcupuncture.addEventListener('click', () => {
        this._switchMode('therapy');
        closeModeDropdown();
      });
    }

    // Floating Viewport Legend Card (Chế độ 1: Bấm để lọc vai trò, bấm lại để chọn tất cả)
    if (this.els.viewportLegendItems) {
      this.els.viewportLegendItems.forEach(item => {
        item.addEventListener('click', () => {
          const role = item.dataset.role;
          if (this.movementVM) this.movementVM.toggleFilterRole(role);
        });
      });
    }

    // Floating Viewport Legend Card (Chế độ 3: Bấm để lọc vai trò trị liệu)
    if (this.els.viewportLegendTherapyItems) {
      this.els.viewportLegendTherapyItems.forEach(item => {
        item.addEventListener('click', () => {
          const role = item.dataset.therapyRole;
          if (this.appVM && this.appVM.acupunctureVM) {
            this.appVM.acupunctureVM.toggleFilterRole(role);
          }
        });
      });
    }

    // Danh sách cử động (Chế độ 1): chọn xong thì chuyển sang phần thông tin
    this.els.movementList?.addEventListener('click', (e) => {
      const id = e.target.closest('[data-movement]')?.dataset.movement;
      if (id) this._openMovement(id);
    });
    this.els.btnChangeMovement?.addEventListener('click', () => this._showMovementBrowser(true));
    this.els.phaseTrack?.addEventListener('click', (e) => {
      const from = e.target.closest('[data-from]')?.dataset.from;
      if (from === undefined) return;
      this._stopMovementPlayback();
      this.movementVM?.setProgress(Number(from) + 0.001); // Nhích qua ranh giới để chắc chắn vào pha mới
    });

    // Dropdown chọn cử động (Chế độ 1)
    this.els.movementViews?.addEventListener('click', (e) => {
      const view = e.target.closest('[data-view]')?.dataset.view;
      if (view) this.sceneVM?.setCameraView(view);
    });
    this.els.movementPlayBtn?.addEventListener('click', () => this._toggleMovementPlayback());
    this.els.movementProgress?.addEventListener('input', (e) => {
      this._stopMovementPlayback();
      this.movementVM?.setProgress(e.target.value / 100);
    });

    if (this.els.movementSelect) {
      this.els.movementSelect.addEventListener('change', (e) => {
        if (this.movementVM) this.movementVM.selectMovement(e.target.value);
      });
    }

    // Thanh tìm kiếm mở rộng (Expandable Search) & Lọc Realtime cử động
    this._setupRealtimeMovementSearch();

    // Bấm vào Tag hiển thị vai trò để đặt lại bộ lọc về "Tất cả"
    if (this.els.currentFilterBadge) {
      this.els.currentFilterBadge.addEventListener('click', () => {
        if (this.movementVM) {
          this.movementVM.filterByRole('all');
        }
      });
    }

    // Chế độ 2: Tìm kiếm huyệt vị
    if (this.els.searchAcupointInput) {
      this.els.searchAcupointInput.addEventListener('input', (e) => {
        if (this.appVM?.acupointMapVM) {
          this.appVM.acupointMapVM.search(e.target.value);
        }
      });
    }

    // Chế độ 2: Lọc phân vùng huyệt vị (Region Pills)
    if (this.els.regionPills) {
      this.els.regionPills.forEach(pill => {
        pill.addEventListener('click', () => {
          const region = pill.dataset.region;
          if (this.appVM?.acupointMapVM) {
            this.appVM.acupointMapVM.filterByRegion(region);
          }
        });
      });
    }

    // Chế độ 2: Đóng bảng chi tiết huyệt & Hiện lại tất cả huyệt
    const closeMapDetail = () => {
      if (this.els.mapAcupointDetailCard) this.els.mapAcupointDetailCard.style.display = 'none';
      if (this.appVM?.acupointMapVM) this.appVM.acupointMapVM.selectAcupoint(null);
      if (this.sceneVM) this.sceneVM.focusAcupoint(null);
    };

    if (this.els.btnCloseMapDetail) {
      this.els.btnCloseMapDetail.addEventListener('click', closeMapDetail);
    }
    if (this.els.btnShowAllAcupointsM2) {
      this.els.btnShowAllAcupointsM2.addEventListener('click', closeMapDetail);
    }

    // Chế độ 3: Đóng bảng chi tiết huyệt chuỗi & Hiện lại tất cả huyệt
    const closeChainAcupoint = () => {
      if (this.els.acupointDetailCard) this.els.acupointDetailCard.style.display = 'none';
      if (this.appVM?.acupunctureVM) this.appVM.acupunctureVM.selectAcupoint(null);
      if (this.sceneVM) this.sceneVM.focusAcupoint(null);
    };

    if (this.els.btnCloseChainAcupoint) {
      this.els.btnCloseChainAcupoint.addEventListener('click', closeChainAcupoint);
    }
    if (this.els.btnShowAllAcupointsM3) {
      this.els.btnShowAllAcupointsM3.addEventListener('click', closeChainAcupoint);
    }

    // Dropdown chọn Hội chứng đau cơ (Chế độ 3)
    if (this.els.chainSelect) {
      this.els.chainSelect.addEventListener('change', (e) => {
        if (this.appVM.acupunctureVM) {
          this.appVM.acupunctureVM.selectChain(e.target.value);
        }
      });
    }

    // Toggle & Slider Hệ Cơ
    if (this.els.toggleMuscles) {
      this.els.toggleMuscles.addEventListener('change', (e) => {
        if (this.sceneVM) this.sceneVM.setShowMuscleLayer(e.target.checked);
      });
    }

    if (this.els.sliderMuscleOpacity) {
      const handleMuscleOpacity = (e) => {
        const val = parseFloat(e.target.value);
        if (this.els.valMuscleOpacity) this.els.valMuscleOpacity.textContent = `${Math.round(val)}%`;
        this.els.sliderMuscleOpacity.style.setProperty('--progress', `${val}%`);
        if (this.sceneVM) this.sceneVM.setMuscleOpacity(val / 100);
      };
      this.els.sliderMuscleOpacity.style.setProperty('--progress', `${this.els.sliderMuscleOpacity.value}%`);
      this.els.sliderMuscleOpacity.addEventListener('input', handleMuscleOpacity);
      this.els.sliderMuscleOpacity.addEventListener('change', handleMuscleOpacity);
    }

    // Toggle & Slider Hệ Thần Kinh
    if (this.els.toggleNervous) {
      this.els.toggleNervous.addEventListener('change', (e) => {
        const checked = e.target.checked;
        if (this.sceneVM) this.sceneVM.setShowNervousLayer(checked);
      });
    }

    if (this.els.sliderNervousOpacity) {
      const handleNervousOpacity = (e) => {
        const val = parseFloat(e.target.value);
        if (this.els.valNervousOpacity) this.els.valNervousOpacity.textContent = `${Math.round(val)}%`;
        this.els.sliderNervousOpacity.style.setProperty('--progress', `${val}%`);
        if (this.sceneVM) this.sceneVM.setNervousOpacity(val / 100);
      };
      this.els.sliderNervousOpacity.style.setProperty('--progress', `${this.els.sliderNervousOpacity.value}%`);
      this.els.sliderNervousOpacity.addEventListener('input', handleNervousOpacity);
      this.els.sliderNervousOpacity.addEventListener('change', handleNervousOpacity);
    }

    // Đặt lại góc nhìn đã được tinh giản theo yêu cầu

    // Chế độ sáng chuẩn duy nhất (Dark theme đã được lược bỏ theo yêu cầu)

    // Đóng bảng chi tiết cơ
    if (this.els.btnCloseDetail) {
      this.els.btnCloseDetail.addEventListener('click', () => {
        if (this.els.muscleDetailCard) this.els.muscleDetailCard.style.display = 'none';
        if (this.sceneVM) this.sceneVM.clearIsolation();
      });
    }

    // === MỤC 2: VIDEO THUYẾT MINH BÀI GIẢNG LISTENERS ===
    // Chuyển Tab trong khung Video (Tóm tắt / Micro-Shots / Transcript)
    document.querySelectorAll('.vtab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.vtab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.vtab-content').forEach(c => c.style.display = 'none');
        btn.classList.add('active');
        const targetId = btn.getAttribute('data-vtab');
        const targetEl = document.getElementById(targetId);
        if (targetEl) targetEl.style.display = 'block';
      });
    });

    // Tìm kiếm trong Playlist bài giảng theo chương
    if (this.els.playlistSearchInput) {
      this.els.playlistSearchInput.addEventListener('input', (e) => {
        this.filterPlaylist(e.target.value);
      });
    }

    // Shortcut Video Infographic đã được chuyển hoàn toàn về Tab Video Bài Giảng

    // Điều hướng Shot trước / Shot sau & Tự động chuyển shot kế tiếp
    if (this.els.btnPrevShot) {
      this.els.btnPrevShot.addEventListener('click', () => {
        this.switchShot(this.currentShotIndex - 1, true);
      });
    }
    if (this.els.btnNextShot) {
      this.els.btnNextShot.addEventListener('click', () => {
        this.switchShot(this.currentShotIndex + 1, true);
      });
    }
    if (this.els.chkAutoNext) {
      this.els.chkAutoNext.addEventListener('change', (e) => {
        this.autoNextShot = e.target.checked;
      });
    }
    if (this.els.html5VideoPlayer) {
      this.els.html5VideoPlayer.addEventListener('ended', () => {
        if (this.autoNextShot && this.currentLecture && this.currentLecture.shots) {
          if (this.currentShotIndex < this.currentLecture.shots.length - 1) {
            this.switchShot(this.currentShotIndex + 1, true);
          }
        }
      });

      // Lắng nghe tiến trình phát để đồng bộ Realtime Transcript từng giây
      this.els.html5VideoPlayer.addEventListener('timeupdate', () => {
        this._syncRealtimeTranscript();
      });
    }

    // Chuyển đổi giữa 2 tab bên cột Sidebar (Thuyết Minh Real-time vs Danh Mục Chương)
    if (this.els.btnStabRealtime && this.els.btnStabPlaylist) {
      this.els.btnStabRealtime.addEventListener('click', () => {
        this.els.btnStabRealtime.classList.add('active');
        this.els.btnStabPlaylist.classList.remove('active');
        if (this.els.panelRealtimeTranscript) this.els.panelRealtimeTranscript.style.display = 'flex';
        if (this.els.panelChapterPlaylist) this.els.panelChapterPlaylist.style.display = 'none';
      });

      this.els.btnStabPlaylist.addEventListener('click', () => {
        this.els.btnStabPlaylist.classList.add('active');
        this.els.btnStabRealtime.classList.remove('active');
        if (this.els.panelChapterPlaylist) this.els.panelChapterPlaylist.style.display = 'flex';
        if (this.els.panelRealtimeTranscript) this.els.panelRealtimeTranscript.style.display = 'none';
      });
    }

    // Tìm kiếm / lọc nhanh trong Realtime Transcript
    if (this.els.rtSearchInput) {
      this.els.rtSearchInput.addEventListener('input', (e) => {
        const q = (e.target.value || '').toLowerCase().trim();
        const items = document.querySelectorAll('.rt-cue-item');
        items.forEach(item => {
          const text = item.textContent.toLowerCase();
          item.style.display = (!q || text.includes(q)) ? 'block' : 'none';
        });
      });
    }

    // Nút Play / Pause mô phỏng khung video (khi xem bài giảng chưa có video thật)
    let isPlaying = false;
    let playInterval = null;
    let simulatedProgress = 32;
    const handleTogglePlay = () => {
      isPlaying = !isPlaying;
      if (this.els.ctrlPlayPause) this.els.ctrlPlayPause.textContent = isPlaying ? '⏸' : '▶';
      if (this.els.btnPlayPlaceholder) {
        this.els.btnPlayPlaceholder.style.transform = isPlaying ? 'scale(0.92)' : 'scale(1)';
        this.els.btnPlayPlaceholder.title = isPlaying ? 'Đang phát mô phỏng bài giảng (Nhấn để tạm dừng)' : 'Nhấn để phát video';
      }
      if (isPlaying) {
        playInterval = setInterval(() => {
          simulatedProgress = (simulatedProgress + 0.5) % 100;
          if (this.els.ctrlTimelineProgress) this.els.ctrlTimelineProgress.style.width = `${simulatedProgress}%`;
        }, 400);
      } else {
        if (playInterval) clearInterval(playInterval);
      }
    };
    if (this.els.btnPlayPlaceholder) this.els.btnPlayPlaceholder.addEventListener('click', handleTogglePlay);
    if (this.els.ctrlPlayPause) this.els.ctrlPlayPause.addEventListener('click', handleTogglePlay);
  }

  _switchMode(rawMode) {
    if (!this.appVM) return;
    let mode = rawMode;
    if (mode === 'movement') mode = 'kinematics';
    if (mode === 'acupuncture') mode = 'therapy';

    this.appVM.setMode(mode);
    document.body.dataset.activeMode = mode;
    if (this._hidePortraitPopup) this._hidePortraitPopup();
    this._updateStageTitle();
    const panelBody = document.querySelector('.info-column-body');
    if (panelBody) panelBody.scrollTop = 0;
    if (this.els.portraitToggleLabel) {
      this.els.portraitToggleLabel.textContent = {
        kinematics: 'Chọn cử động, xem nhóm cơ',
        acupoints: 'Tra cứu 90 huyệt đạo',
        therapy: 'Chọn hội chứng, xem huyệt'
      }[mode];
    }
    // Trình phát chỉ thuộc chế độ cử động; đổi chế độ thì đưa mô hình về giữa khung
    const isMoving = mode === 'kinematics' && Boolean(this.movementVM?.state.selectedMovement?.keyframes);
    if (mode !== 'kinematics') this._stopMovementPlayback();
    if (this.els.movementPlayer) this.els.movementPlayer.style.display = isMoving ? 'flex' : 'none';
    if (this.els.movementViews) this.els.movementViews.style.display = isMoving ? 'flex' : 'none';
    this.sceneVM?.setCameraView(isMoving ? 'front' : 'home');

    // Bỏ active tất cả các tab
    if (this.els.tabModeKinematics) this.els.tabModeKinematics.classList.remove('active');
    if (this.els.tabModeAcupoints) this.els.tabModeAcupoints.classList.remove('active');
    if (this.els.tabModeTherapy) this.els.tabModeTherapy.classList.remove('active');

    // Ẩn tất cả các container
    if (this.els.mode1Container) this.els.mode1Container.style.display = 'none';
    if (this.els.mode2Container) this.els.mode2Container.style.display = 'none';
    if (this.els.mode3Container) this.els.mode3Container.style.display = 'none';

    // Ẩn các bảng chi tiết
    if (this.els.muscleDetailCard) this.els.muscleDetailCard.style.display = 'none';
    if (this.els.acupointDetailCard) this.els.acupointDetailCard.style.display = 'none';
    if (this.els.mapAcupointDetailCard) this.els.mapAcupointDetailCard.style.display = 'none';

    if (mode === 'kinematics') {
      if (this.els.tabModeKinematics) this.els.tabModeKinematics.classList.add('active');
      if (this.els.modeDropdownLabel) this.els.modeDropdownLabel.textContent = 'Động học cử động';
      if (this.els.mode1Container) this.els.mode1Container.style.display = 'flex';

      // Hiện floating legend card Chế độ 1, ẩn Chế độ 2 & 3
      if (this.els.viewportLegendCard) this.els.viewportLegendCard.style.display = 'flex';
      if (this.els.viewportLegendAcupoints) this.els.viewportLegendAcupoints.style.display = 'none';
      if (this.els.viewportLegendTherapy) this.els.viewportLegendTherapy.style.display = 'none';

      // Ẩn điều khiển Hệ Thần Kinh ở Chế độ 1 theo yêu cầu người dùng
      if (this.els.cardControlNervous) this.els.cardControlNervous.style.display = 'none';
      if (this.els.toggleNervous) this.els.toggleNervous.checked = false;
      if (this.els.toggleMuscles) this.els.toggleMuscles.checked = true;

      // Phục hồi hệ cơ 100%
      if (this.els.sliderMuscleOpacity) {
        this.els.sliderMuscleOpacity.value = 100;
        this.els.sliderMuscleOpacity.style.setProperty('--progress', '100%');
      }
      if (this.els.valMuscleOpacity) this.els.valMuscleOpacity.textContent = '100%';

      if (this.sceneVM) {
        this.sceneVM.setShowNervousLayer(false);
        this.sceneVM.setShowMuscleLayer(true);
        this.sceneVM.setMuscleOpacity(1.0);
      }

    } else if (mode === 'acupoints') {
      if (this.els.tabModeAcupoints) this.els.tabModeAcupoints.classList.add('active');
      if (this.els.modeDropdownLabel) this.els.modeDropdownLabel.textContent = 'Bản đồ huyệt đạo 3D';
      if (this.els.mode2Container) this.els.mode2Container.style.display = 'flex';

      // Hiện floating legend card Chế độ 2, ẩn Chế độ 1 & 3
      if (this.els.viewportLegendCard) this.els.viewportLegendCard.style.display = 'none';
      if (this.els.viewportLegendAcupoints) this.els.viewportLegendAcupoints.style.display = 'flex';
      if (this.els.viewportLegendTherapy) this.els.viewportLegendTherapy.style.display = 'none';

      // Hiện điều khiển Hệ Thần Kinh và kích hoạt hiển thị Hệ Thần Kinh + Hệ Cơ
      if (this.els.cardControlNervous) this.els.cardControlNervous.style.display = 'flex';
      if (this.els.toggleNervous) this.els.toggleNervous.checked = true;
      if (this.els.toggleMuscles) this.els.toggleMuscles.checked = true;

      // Mặc định Hệ Cơ chỉ có opaque = 10% khởi điểm, Hệ Thần Kinh 90%
      if (this.els.sliderMuscleOpacity) {
        this.els.sliderMuscleOpacity.value = 10;
        this.els.sliderMuscleOpacity.style.setProperty('--progress', '10%');
      }
      if (this.els.valMuscleOpacity) this.els.valMuscleOpacity.textContent = '10%';
      if (this.els.sliderNervousOpacity) {
        this.els.sliderNervousOpacity.value = 90;
        this.els.sliderNervousOpacity.style.setProperty('--progress', '90%');
      }
      if (this.els.valNervousOpacity) this.els.valNervousOpacity.textContent = '90%';

      if (this.sceneVM) {
        this.sceneVM.setShowMuscleLayer(true);
        this.sceneVM.setShowNervousLayer(true);
        this.sceneVM.setMuscleOpacity(0.10);
        this.sceneVM.setNervousOpacity(0.90);
      }

      // Render danh sách 80 huyệt
      if (this.appVM.acupointMapVM) {
        this._renderAcupointMapList(this.appVM.acupointMapVM.state.activeAcupoints);
      }

    } else if (mode === 'therapy') {
      if (this.els.tabModeTherapy) this.els.tabModeTherapy.classList.add('active');
      if (this.els.modeDropdownLabel) this.els.modeDropdownLabel.textContent = 'Châm cứu trị liệu';
      if (this.els.mode3Container) this.els.mode3Container.style.display = 'flex';

      // Ẩn legend Chế độ 1 & 2, HIỆN floating legend card cho Chế độ 3
      if (this.els.viewportLegendCard) this.els.viewportLegendCard.style.display = 'none';
      if (this.els.viewportLegendAcupoints) this.els.viewportLegendAcupoints.style.display = 'none';
      if (this.els.viewportLegendTherapy) this.els.viewportLegendTherapy.style.display = 'flex';

      // Hiện điều khiển Hệ Thần Kinh nhưng mặc định tắt
      if (this.els.cardControlNervous) this.els.cardControlNervous.style.display = 'flex';
      if (this.els.toggleNervous) this.els.toggleNervous.checked = false;
      if (this.els.toggleMuscles) this.els.toggleMuscles.checked = true;

      // Phục hồi hệ cơ 100%
      if (this.els.sliderMuscleOpacity) {
        this.els.sliderMuscleOpacity.value = 100;
        this.els.sliderMuscleOpacity.style.setProperty('--progress', '100%');
      }
      if (this.els.valMuscleOpacity) this.els.valMuscleOpacity.textContent = '100%';

      if (this.sceneVM) {
        this.sceneVM.setShowNervousLayer(false);
        this.sceneVM.setShowMuscleLayer(true);
        this.sceneVM.setMuscleOpacity(1.0);
      }

      // Tự động chọn chuỗi đầu tiên nếu chưa chọn
      if (this.appVM.acupunctureVM && !this.appVM.acupunctureVM.state.selectedChainId) {
        const chains = this.appVM.getChains();
        if (chains && chains.length > 0) {
          const firstId = chains[0].id;
          if (this.els.chainSelect) this.els.chainSelect.value = firstId;
          this.appVM.acupunctureVM.selectChain(firstId);
        }
      }
    }
  }

  // ============================================================
  // TIÊU ĐỀ KHUNG 3D & DANH SÁCH CỬ ĐỘNG
  // ============================================================
  /** Bỏ phần tiếng Anh trong ngoặc ở cuối tên */
  _shortName(name) {
    return (name || '').replace(/\s*\([^()]*\)\s*$/, '');
  }

  _updateStageTitle() {
    if (!this.els.stageTitle) return;
    const mode = this.appVM?.state.activeMode;
    const titles = {
      acupoints: '90 huyệt đạo toàn thân',
      therapy: this._shortName(this.appVM?.acupunctureVM?.state.selectedChain?.name_vi) || 'Chọn một hội chứng'
    };
    this.els.stageTitle.textContent = titles[mode]
      || this._shortName(this.movementVM?.state.selectedMovement?.name_vi) || 'Chọn một cử động';
  }

  _showMovementBrowser(isOpen) {
    if (this.els.movementBrowser) this.els.movementBrowser.style.display = isOpen ? 'block' : 'none';
    if (this.els.movementInfo) this.els.movementInfo.style.display = isOpen ? 'none' : 'block';
    const card = document.getElementById('muscles-card');
    if (card) card.style.display = isOpen ? 'none' : 'block';
    const body = document.querySelector('.info-column-body');
    if (body) body.scrollTop = 0;
    if (isOpen) this._markCurrentMovement();
  }

  _openMovement(id) {
    if (id !== this.movementVM?.state.selectedMovementId) this.movementVM?.selectMovement(id);
    this._showMovementBrowser(false);
    if (document.body.classList.contains('layout-portrait')) this._setPortraitView('canvas');
  }

  _markCurrentMovement() {
    const current = this.movementVM?.state.selectedMovementId;
    this.els.movementList?.querySelectorAll('[data-movement]').forEach(btn => {
      btn.setAttribute('aria-current', btn.dataset.movement === current ? 'true' : 'false');
    });
  }

  /** Dựng danh sách từ các nhóm của dropdown để hai nơi luôn cùng dữ liệu */
  _renderMovementList() {
    if (!this.els.movementList) return;
    this.els.movementList.innerHTML = '';
    this.els.movementSelect.querySelectorAll('optgroup').forEach(group => {
      const title = document.createElement('h3');
      title.textContent = group.label;
      this.els.movementList.appendChild(title);
      group.querySelectorAll('option').forEach(opt => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.dataset.movement = opt.value;
        btn.textContent = this._shortName(this.appVM.getMovements().find(m => m.id === opt.value)?.name_vi);
        this.els.movementList.appendChild(btn);
      });
    });
    this._markCurrentMovement();
  }

  // ============================================================
  // ĐỔ DỮ LIỆU DROPDOWNS
  // ============================================================
  _populateMovementDropdown(filterQuery = '') {
    if (!this.els.movementSelect || !this.appVM) return;

    let movements = this.appVM.getMovements();
    const q = (filterQuery || '').trim().toLowerCase();
    if (q) {
      movements = movements.filter(m => {
        const vi = (m.name_vi || '').toLowerCase();
        const en = (m.name_en || '').toLowerCase();
        return vi.includes(q) || en.includes(q);
      });
    }

    this.els.movementSelect.innerHTML = '<option value="">— Chọn chuyển động mẫu —</option>';

    const groupPresets = document.createElement('optgroup');
    groupPresets.label = 'Toàn thân và Đạo Dẫn';

    const groupLeg = document.createElement('optgroup');
    groupLeg.label = 'Chi dưới và khung chậu';

    const groupShoulder = document.createElement('optgroup');
    groupShoulder.label = 'Khớp vai và đai vai';

    const groupElbow = document.createElement('optgroup');
    groupElbow.label = 'Khuỷu và cẳng tay';

    const presetIds = ['overhead_reach', 'trunk_rotation', 'walking_gait', 'forward_bending', 'archer_pull', 'daodan_archer_pull', 'daodan_hand_behind_back'];
    const legIds = ['squat', 'lunges', 'deadlift', 'hip_thrust'];

    movements.forEach(m => {
      const opt = document.createElement('option');
      opt.value = m.id;
      opt.textContent = `${m.name_vi} (${m.name_en || ''})`;

      if (presetIds.includes(m.id)) {
        groupPresets.appendChild(opt);
      } else if (legIds.includes(m.id) || m.id.startsWith('leg_') || m.id.startsWith('hip_')) {
        groupLeg.appendChild(opt);
      } else if (m.id.startsWith('shoulder_') || m.id.startsWith('scapular_')) {
        groupShoulder.appendChild(opt);
      } else if (m.id.startsWith('elbow_')) {
        groupElbow.appendChild(opt);
      } else {
        groupPresets.appendChild(opt);
      }
    });

    if (groupPresets.children.length > 0) this.els.movementSelect.appendChild(groupPresets);
    if (groupLeg.children.length > 0) this.els.movementSelect.appendChild(groupLeg);
    if (groupShoulder.children.length > 0) this.els.movementSelect.appendChild(groupShoulder);
    if (groupElbow.children.length > 0) this.els.movementSelect.appendChild(groupElbow);
    if (!q) this._renderMovementList();
  }

  _populateChainDropdown() {
    if (!this.els.chainSelect || !this.appVM) return;

    const chains = this.appVM.getChains();
    this.els.chainSelect.innerHTML = '<option value="">— Chọn bệnh lý cân cơ / điểm đau —</option>';

    chains.forEach(chain => {
      const opt = document.createElement('option');
      opt.value = chain.id;
      opt.textContent = `${chain.name_vi}`;
      this.els.chainSelect.appendChild(opt);
    });
  }

  // ============================================================
  // RENDER THÔNG TIN CHẾ ĐỘ 1: CỬ ĐỘNG
  // ============================================================
  _renderMovementInfo(movement) {
    if (!this.els.movementInfo) return;
    this._stopMovementPlayback();
    this._updateStageTitle();

    if (!movement) {
      this._showMovementBrowser(true);
      if (this.els.movementPlayer) this.els.movementPlayer.style.display = 'none';
      if (this.els.movementViews) this.els.movementViews.style.display = 'none';
      if (this.els.movementSelect) this.els.movementSelect.value = '';
      return;
    }

    if (this.els.movementSelect && movement.id) {
      this.els.movementSelect.value = movement.id;
    }

    this._showMovementBrowser(false);

    if (this.els.movementDesc) {
      this.els.movementDesc.textContent = movement.description_vi || movement.description || '';
    }

    if (this.els.movementPlane) {
      this.els.movementPlane.textContent = `${movement.plane_vi || 'Mặt phẳng giải phẫu'}`;
    }

    if (this.els.movementRom) {
      this.els.movementRom.textContent = movement.range_of_motion || 'Sinh lý';
    }

    if (this.els.movementPhases) {
      this.els.movementPhases.innerHTML = '';
      if (movement.phases && movement.phases.length > 0) {
        movement.phases.forEach((phase) => {
          const div = document.createElement('div');
          div.className = 'phase-item';
          div.innerHTML = `<strong>${phase.range}</strong> <span>${phase.primary}</span>`;
          if (phase.from !== undefined) {
            div.dataset.from = phase.from;
            div.dataset.to = phase.to;
          }
          this.els.movementPhases.appendChild(div);
        });
      }
    }

    if (this.els.phaseTrack) {
      this.els.phaseTrack.innerHTML = '';
      (movement.phases || []).filter(p => p.from !== undefined).forEach(phase => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'phase-segment';
        btn.style.flexGrow = phase.to - phase.from;
        btn.dataset.from = phase.from;
        btn.dataset.to = phase.to;
        btn.title = phase.range;
        const label = document.createElement('span');
        label.textContent = phase.range;
        btn.appendChild(label);
        this.els.phaseTrack.appendChild(btn);
      });
    }

    if (this.els.movementPlayer) {
      const hasKeyframes = Boolean(movement.keyframes);
      this.els.movementPlayer.style.display = hasKeyframes ? 'flex' : 'none';
      if (this.els.movementViews) this.els.movementViews.style.display = hasKeyframes ? 'flex' : 'none';
      if (hasKeyframes) {
        this.sceneVM?.setCameraView('front');
        this._syncMovementProgress(0);
        this._toggleMovementPlayback();
      }
    }
  }

  // ============================================================
  // TRÌNH PHÁT CỬ ĐỘNG (chỉ hiện với cử động có keyframes)
  // ============================================================
  _toggleMovementPlayback() {
    if (this._playbackId) {
      this._stopMovementPlayback();
      return;
    }
    const { duration_ms: durationMs = 7000, loop = false } = this.movementVM.state.selectedMovement || {};
    let progress = this.movementVM.state.movementProgress;
    if (progress >= 1) progress = 0;
    let last = performance.now();
    this._setPlayButton(true);

    const step = (now) => {
      progress += (now - last) / durationMs;
      progress = loop ? progress % 1 : Math.min(1, progress);
      last = now;
      this.movementVM.setProgress(progress);
      if (progress >= 1) {
        this._stopMovementPlayback();
      } else {
        this._playbackId = requestAnimationFrame(step);
      }
    };
    this._playbackId = requestAnimationFrame(step);
  }

  _stopMovementPlayback() {
    if (this._playbackId) cancelAnimationFrame(this._playbackId);
    this._playbackId = null;
    this._setPlayButton(false);
  }

  _setPlayButton(isPlaying) {
    if (!this.els.movementPlayBtn) return;
    const label = isPlaying ? 'Tạm dừng' : 'Phát';
    this.els.movementPlayBtn.classList.toggle('is-playing', isPlaying);
    this.els.movementPlayBtn.setAttribute('aria-label', label);
    this.els.movementPlayBtn.title = label;
  }

  _syncMovementProgress(progress) {
    const percent = Math.round(progress * 100);
    if (this.els.movementProgress) {
      this.els.movementProgress.value = percent;
      this.els.movementProgress.style.setProperty('--progress', `${percent}%`);
    }
    [this.els.movementPhases, this.els.phaseTrack].forEach(box => box?.querySelectorAll('[data-from]').forEach(el => {
      const from = Number(el.dataset.from);
      const to = Number(el.dataset.to);
      el.classList.toggle('is-current', progress >= from && (progress < to || to === 1));
    }));
    if (this.els.playerPhase) this.els.playerPhase.textContent = this.movementVM?.getCurrentPhase()?.range || '';

    // Danh sách cơ đổi theo pha: chỉ dựng lại khi bước sang pha khác
    const phase = this.movementVM?.getCurrentPhase();
    if (phase && phase !== this._listedPhase) this._renderMuscleList(this.movementVM.state.activeMuscles);
  }

  _renderMuscleList(muscles) {
    if (!this.els.muscleList) return;

    if (!muscles || muscles.length === 0) {
      this.els.muscleList.innerHTML = '<li class="muscle-placeholder">Chọn một cử động để xem vai trò từng nhóm cơ</li>';
      return;
    }

    this.els.muscleList.innerHTML = '';

    const phase = this.movementVM?.state.filterRole === 'all' ? this.movementVM.getCurrentPhase() : null;
    this._listedPhase = phase;
    if (phase?.roles) muscles = muscles.map(m => ({ ...m, role: phase.roles[m.id] || m.role }));

    const roleMeta = {
      agonist: {
        title: 'Chủ vận',
        color: '#ef4444',
        label: 'Chủ vận',
        badgeClass: 'role-agonist'
      },
      antagonist: {
        title: 'Đối vận',
        color: '#0ea5e9',
        label: 'Đối vận',
        badgeClass: 'role-antagonist'
      },
      synergist: {
        title: 'Hiệp đồng, liên đới',
        color: '#f59e0b',
        label: 'Hiệp đồng',
        badgeClass: 'role-synergist'
      },
      stabilizer: {
        title: 'Ổn định',
        color: '#10b981',
        label: 'Ổn định',
        badgeClass: 'role-stabilizer'
      }
    };

    const currentFilter = this.movementVM ? this.movementVM.state.filterRole : 'all';

    const createMuscleItem = (muscle) => {
      const li = document.createElement('li');
      li.className = `muscle-item role-${muscle.role}`;
      const isWorking = Boolean(phase?.focus?.includes(muscle.id));
      if (phase?.focus) li.classList.add(isWorking ? 'is-working' : 'is-resting');
      const meta = roleMeta[muscle.role] || { label: muscle.role, badgeClass: '' };

      li.innerHTML = `
        <div class="muscle-item-row-top">
          <span class="muscle-item-name">${muscle.name_vi || muscle.id}</span>
          <span class="role-badge ${meta.badgeClass}">${meta.label}</span>
        </div>
        <div class="muscle-item-row-bottom">
          <span class="muscle-item-latin">${muscle.name_latin || ''}</span>
          ${isWorking ? '<span class="muscle-item-working">Đang làm việc</span>' : ''}
        </div>
      `;

      li.addEventListener('click', () => {
        if (this.movementVM) this.movementVM.selectMuscleForDetail(muscle.id);
        if (this.sceneVM) this.sceneVM.isolateMuscle(muscle.id);
      });

      return li;
    };

    if (!currentFilter || currentFilter === 'all') {
      // Khi chọn "Tất cả": sắp xếp theo category headers (Chủ vận -> Đối vận -> Hiệp đồng -> Ổn định)
      const roles = ['agonist', 'antagonist', 'synergist', 'stabilizer'];
      roles.forEach(roleKey => {
        const groupMuscles = muscles.filter(m => m.role === roleKey);
        if (groupMuscles.length === 0) return;

        const catBlock = document.createElement('div');
        catBlock.className = 'muscle-category-block';

        const catHeader = document.createElement('div');
        catHeader.className = 'muscle-category-header';
        catHeader.style.setProperty('--category-color', roleMeta[roleKey].color);
        catHeader.innerHTML = `
          <span class="muscle-category-title">${roleMeta[roleKey].title}</span>
          <span class="muscle-category-count">${groupMuscles.length}</span>
        `;
        catBlock.appendChild(catHeader);

        const groupList = document.createElement('ul');
        groupList.className = 'muscle-group-sublist';
        groupMuscles.forEach(muscle => {
          groupList.appendChild(createMuscleItem(muscle));
        });
        catBlock.appendChild(groupList);

        this.els.muscleList.appendChild(catBlock);
      });
    } else {
      // Khi áp dụng filter: chỉ hiển thị các nhóm cơ có liên quan đến filter được chọn
      const filteredGroup = muscles.filter(m => m.role === currentFilter);
      if (filteredGroup.length === 0) {
        this.els.muscleList.innerHTML = `<li class="muscle-placeholder">Không có nhóm cơ nào thuộc vai trò này trong cử động hiện tại</li>`;
        return;
      }

      const catBlock = document.createElement('div');
      catBlock.className = 'muscle-category-block';

      const catHeader = document.createElement('div');
      catHeader.className = 'muscle-category-header';
      catHeader.style.setProperty('--category-color', roleMeta[currentFilter]?.color || 'var(--cyan)');
      catHeader.innerHTML = `
        <span class="muscle-category-title">${roleMeta[currentFilter]?.title || currentFilter}</span>
        <span class="muscle-category-count">${filteredGroup.length}</span>
      `;
      catBlock.appendChild(catHeader);

      const groupList = document.createElement('ul');
      groupList.className = 'muscle-group-sublist';
      filteredGroup.forEach(muscle => {
        groupList.appendChild(createMuscleItem(muscle));
      });
      catBlock.appendChild(groupList);

      this.els.muscleList.appendChild(catBlock);
    }
  }

  _updateFilterButtons(currentRole) {
    const role = currentRole || 'all';
    const roleMap = {
      all: { name: 'Tất cả', color: '#C92A2A', bg: 'var(--bg-pure-white)', border: '#C92A2A' },
      agonist: { name: 'Chủ vận', color: '#ef4444', bg: 'rgba(239, 68, 68, 0.06)', border: '#ef4444' },
      antagonist: { name: 'Đối vận', color: '#0284c7', bg: 'rgba(2, 132, 199, 0.06)', border: '#0284c7' },
      synergist: { name: 'Hiệp đồng', color: '#d97706', bg: 'rgba(245, 158, 11, 0.06)', border: '#d97706' },
      stabilizer: { name: 'Ổn định', color: '#10b981', bg: 'rgba(16, 185, 129, 0.06)', border: '#10b981' }
    };
    const info = roleMap[role] || roleMap.all;

    // Cập nhật tag hiển thị vai trò trong card Các nhóm cơ tham gia (khớp thiết kế tinh giản)
    const badge = this.els.currentFilterBadge || document.getElementById('current-filter-badge');
    if (badge) {
      badge.textContent = role === 'all' ? 'Tất cả' : `${info.name}, bỏ lọc`;
      badge.setAttribute('data-role', role);
      badge.title = role === 'all' 
        ? 'Bấm vào các nhãn màu phía trên mô hình để lọc vai trò' 
        : `Đang lọc: ${info.name}. Bấm vào đây hoặc chọn lại trong Chú giải để xem Tất cả`;
    }

    // Cập nhật các mục trong Floating Legend Card góc trên-phải 3D Viewport
    if (this.els.viewportLegendItems) {
      this.els.viewportLegendItems.forEach(item => {
        if (role !== 'all' && item.dataset.role === role) {
          item.classList.add('active');
        } else {
          item.classList.remove('active');
        }
      });
    }

    // Re-render muscle list với active filter
    if (this.movementVM) {
      this._renderMuscleList(this.movementVM.state.activeMuscles);
    }
  }

  // ============================================================
  // HỆ THỐNG THANH TÌM KIẾM MỞ RỘNG (EXPANDABLE SEARCH) & REALTIME FILTER
  // ============================================================
  _setupRealtimeMovementSearch() {
    const input = this.els.searchInput;
    const box = this.els.movementSearchBox;
    const clearBtn = this.els.btnClearSearch;
    const dropdown = this.els.searchResultsDropdown;
    const countEl = this.els.searchResultsCount;
    const listEl = this.els.searchResultsList;

    if (!input || !box || !dropdown || !listEl) return;

    let focusedIndex = -1;

    // Helper: chuẩn hóa chuỗi bỏ dấu tiếng Việt để tìm kiếm siêu nhạy
    const normalize = (str) => {
      return (str || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .toLowerCase()
        .trim();
    };

    // Helper: bôi đậm từ khóa khớp trong text
    const highlightMatch = (text, query) => {
      if (!query || !text) return text || '';
      const normText = normalize(text);
      const normQ = normalize(query);
      const idx = normText.indexOf(normQ);
      if (idx === -1) return text;
      const before = text.slice(0, idx);
      const match = text.slice(idx, idx + query.length);
      const after = text.slice(idx + query.length);
      return `${before}<mark class="search-match">${match}</mark>${after}`;
    };

    const renderResults = (query) => {
      const q = (query || '').trim();
      if (!q) {
        box.classList.remove('is-expanded');
        dropdown.style.display = 'none';
        if (clearBtn) clearBtn.style.display = 'none';
        this._populateMovementDropdown('');
        return;
      }

      if (clearBtn) clearBtn.style.display = 'inline-flex';
      box.classList.add('is-expanded');

      const normQ = normalize(q);
      const movements = this.appVM ? this.appVM.getMovements() : [];

      // Tìm kiếm đa chiều: tên tiếng Việt, tên tiếng Anh, mô tả, và danh sách cơ
      const matches = [];
      movements.forEach(m => {
        const normVi = normalize(m.name_vi);
        const normEn = normalize(m.name_en);
        const normDesc = normalize(m.description_vi);

        let score = 0;
        let matchedMuscleName = '';

        if (normVi.startsWith(normQ)) score = 100;
        else if (normVi.includes(normQ)) score = 80;
        else if (normEn.includes(normQ)) score = 60;
        else {
          const muscles = m.muscles || [];
          for (const mRole of muscles) {
            const mId = mRole.muscleId || mRole.id;
            const detail = this.appVM?.muscleData?.[mId] || {};
            const normMVi = normalize(detail.name_vi || mId);
            const normMLatin = normalize(detail.name_latin || '');
            if (normMVi.includes(normQ) || normMLatin.includes(normQ)) {
              score = 40;
              matchedMuscleName = detail.name_vi || mId;
              break;
            }
          }
          if (score === 0 && normDesc.includes(normQ)) {
            score = 20;
          }
        }

        if (score > 0) {
          matches.push({ movement: m, score, matchedMuscleName });
        }
      });

      // Sắp xếp theo mức độ khớp
      matches.sort((a, b) => b.score - a.score);

      // Cập nhật cả native select để đồng bộ dữ liệu
      this._populateMovementDropdown(q);

      dropdown.style.display = 'block';
      focusedIndex = -1;

      if (matches.length === 0) {
        if (countEl) countEl.textContent = '0 kết quả';
        listEl.innerHTML = `<li class="search-no-results">Không tìm thấy cử động hoặc nhóm cơ phù hợp với <em>"${q}"</em></li>`;
        return;
      }

      if (countEl) countEl.textContent = `${matches.length} cử động phù hợp`;
      listEl.innerHTML = '';

      const presetIds = ['overhead_reach', 'trunk_rotation', 'walking_gait', 'forward_bending', 'archer_pull', 'daodan_archer_pull', 'daodan_hand_behind_back'];

      matches.forEach(({ movement: m, matchedMuscleName }, index) => {
        const li = document.createElement('li');
        li.className = 'search-result-item';
        li.dataset.index = index;
        li.dataset.id = m.id;

        const isPreset = presetIds.includes(m.id);
        const badgeLabel = isPreset ? 'Chuỗi Đạo Dẫn' : (m.plane_vi || 'Cử Động 3D');
        const badgeClass = isPreset ? 'result-badge badge-preset' : 'result-badge';

        const highlightedTitle = highlightMatch(m.name_vi, q);

        li.innerHTML = `
          <div class="result-title">${highlightedTitle}</div>
          <div class="result-meta">
            <span class="${badgeClass}">${badgeLabel}</span>
            <span>${m.name_en || ''}</span>
            ${matchedMuscleName ? `<span class="result-matched-muscle">• Cơ: ${highlightMatch(matchedMuscleName, q)}</span>` : ''}
          </div>
        `;

        li.addEventListener('click', () => {
          this._selectSearchResult(m);
        });

        listEl.appendChild(li);
      });
    };

    input.addEventListener('input', (e) => {
      renderResults(e.target.value);
    });

    input.addEventListener('focus', () => {
      if (input.value.trim()) {
        renderResults(input.value);
      }
    });

    input.addEventListener('keydown', (e) => {
      const items = listEl.querySelectorAll('.search-result-item');
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (items.length > 0) {
          focusedIndex = (focusedIndex + 1) % items.length;
          this._highlightDropdownItem(items, focusedIndex);
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (items.length > 0) {
          focusedIndex = (focusedIndex - 1 + items.length) % items.length;
          this._highlightDropdownItem(items, focusedIndex);
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (items.length > 0) {
          const targetIndex = focusedIndex >= 0 ? focusedIndex : 0;
          const targetId = items[targetIndex]?.dataset.id;
          if (targetId && this.appVM) {
            const m = this.appVM.getMovements().find(x => x.id === targetId);
            if (m) this._selectSearchResult(m);
          }
        }
      } else if (e.key === 'Escape') {
        dropdown.style.display = 'none';
        box.classList.remove('is-expanded');
      }
    });

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        input.value = '';
        clearBtn.style.display = 'none';
        dropdown.style.display = 'none';
        box.classList.remove('is-expanded');
        this._populateMovementDropdown('');
        input.focus();
      });
    }

    // Đóng dropdown khi click ra ngoài ô tìm kiếm
    document.addEventListener('click', (e) => {
      if (!box.contains(e.target)) {
        dropdown.style.display = 'none';
        box.classList.remove('is-expanded');
      }
    });
  }

  _highlightDropdownItem(items, index) {
    items.forEach((it, idx) => {
      if (idx === index) {
        it.classList.add('is-focused');
        it.scrollIntoView({ block: 'nearest' });
      } else {
        it.classList.remove('is-focused');
      }
    });
  }

  _selectSearchResult(movement) {
    if (!movement) return;
    // Trả lại danh sách đầy đủ cho lần mở sau
    if (this.els.searchInput) this.els.searchInput.value = '';
    if (this.els.btnClearSearch) this.els.btnClearSearch.style.display = 'none';
    this._populateMovementDropdown('');
    this._openMovement(movement.id);
    if (this.els.movementSelect) this.els.movementSelect.value = movement.id;
    if (this.els.searchResultsDropdown) this.els.searchResultsDropdown.style.display = 'none';
    if (this.els.movementSearchBox) this.els.movementSearchBox.classList.remove('is-expanded');
  }

  // ============================================================
  // RENDER THÔNG TIN CHẾ ĐỘ 2: BẢN ĐỒ 90 HUYỆT ĐẠO TOÀN THÂN
  // ============================================================
  _renderAcupointMapList(points) {
    if (!this.els.acupointMapList) return;

    const count = points ? points.length : 0;
    if (this.els.lblActiveAcupointCount) {
      this.els.lblActiveAcupointCount.textContent = count;
    }

    if (!points || points.length === 0) {
      this.els.acupointMapList.innerHTML = '<div class="acupoint-placeholder" style="padding: 16px; text-align: center; color: var(--muted); font-size: 0.8rem;">Không tìm thấy huyệt vị phù hợp với từ khóa hoặc phân vùng</div>';
      return;
    }

    this.els.acupointMapList.innerHTML = '';
    const selectedCode = this.appVM?.acupointMapVM?.state.selectedAcupoint?.code;

    points.forEach(pt => {
      const isExpanded = (pt.code === selectedCode);
      const item = document.createElement('div');
      item.className = 'acupoint-map-item' + (isExpanded ? ' is-expanded active' : '');
      item.dataset.code = pt.code;
      item.innerHTML = `
        <div class="acupoint-item-header" role="button" tabindex="0" aria-expanded="${isExpanded}">
          <div class="acupoint-item-main">
            <span class="acupoint-item-code">${pt.code}</span>
            <div class="acupoint-item-titles">
              <div class="acupoint-item-title-row">
                <span class="acupoint-item-name">${pt.name_vi}</span>
                ${pt.name_han_viet ? `<span class="acupoint-item-han">(${pt.name_han_viet})</span>` : ''}
              </div>
              <div class="acupoint-item-meridian">${pt.meridian_vi || ''}</div>
            </div>
          </div>
          <div class="acupoint-item-meta">
            <span class="acupoint-region-tag">${pt.region_vi || pt.region || ''}</span>
            <span class="acupoint-chevron">${''}</span>
          </div>
        </div>
        <div class="acupoint-item-body">
          <div class="acupoint-detail-grid">
            <div class="acupoint-detail-field">
              <span class="field-label">Định vị giải phẫu</span>
              <span class="field-value">${pt.location_vi || 'Đang cập nhật'}</span>
            </div>
            <div class="acupoint-detail-field">
              <span class="field-label">Độ sâu, hướng kim</span>
              <span class="field-value">${pt.depth_mm || ''}${pt.direction_vi ? ` • Hướng kim: ${pt.direction_vi}` : ''}</span>
            </div>
            <div class="acupoint-detail-field">
              <span class="field-label">Cảm giác đắc khí</span>
              <span class="field-value">${pt.deqi_vi || 'Tê, tức, nặng, căng lan theo kinh lạc (Đắc khí).'}</span>
            </div>
            <div class="acupoint-detail-field">
              <span class="field-label">Tác dụng, chỉ định</span>
              <span class="field-value">${pt.indications_vi || 'Điều hòa khí huyết, thư cân hoạt lạc.'}</span>
            </div>
          </div>
          ${pt.safety_vi ? `
            <div class="acupoint-safety-box">
              <div class="safety-label">Lưu ý an toàn</div>
              <div class="safety-text">${pt.safety_vi}</div>
            </div>
          ` : ''}
          <div class="acupoint-card-actions">
            <button type="button" class="btn-focus-3d" data-code="${pt.code}">
              Xem trên mô hình
            </button>
            <button type="button" class="btn-collapse-item" data-code="${pt.code}">
              Thu gọn
            </button>
          </div>
        </div>
      `;

      const header = item.querySelector('.acupoint-item-header');
      if (header) {
        header.addEventListener('click', (e) => {
          e.stopPropagation();
          if (this.appVM?.acupointMapVM) {
            this.appVM.acupointMapVM.selectAcupoint(pt.code);
          }
        });
        header.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            header.click();
          }
        });
      }

      const btnFocus = item.querySelector('.btn-focus-3d');
      if (btnFocus) {
        btnFocus.addEventListener('click', (e) => {
          e.stopPropagation();
          if (this.sceneVM) this.sceneVM.focusAcupoint(pt.code);
          if (document.body.classList.contains('layout-portrait')) {
            this._setPortraitView('canvas');
            this._showPortraitAcupointPopup(pt);
          }
        });
      }

      const btnCollapse = item.querySelector('.btn-collapse-item');
      if (btnCollapse) {
        btnCollapse.addEventListener('click', (e) => {
          e.stopPropagation();
          if (this.appVM?.acupointMapVM) {
            this.appVM.acupointMapVM.selectAcupoint(null);
          }
        });
      }

      this.els.acupointMapList.appendChild(item);
    });
  }

  _renderMapAcupointDetail(pt) {
    if (this.els.mapAcupointDetailCard) {
      this.els.mapAcupointDetailCard.style.display = 'none';
    }

    if (document.body.classList.contains('layout-portrait') && document.body.dataset.portraitView === 'canvas') {
      if (pt) {
        this._showPortraitAcupointPopup(pt);
      } else {
        this._hidePortraitPopup();
      }
    }

    if (!this.els.acupointMapList) return;

    const items = this.els.acupointMapList.querySelectorAll('.acupoint-map-item');
    if (!pt) {
      items.forEach(el => {
        el.classList.remove('is-expanded', 'active');
        const header = el.querySelector('.acupoint-item-header');
        if (header) header.setAttribute('aria-expanded', 'false');
        const body = el.querySelector('.acupoint-item-body');
        if (body) body.style.display = 'none';
      });
      return;
    }

    items.forEach(el => {
      const isMatch = (el.dataset.code === pt.code);
      const header = el.querySelector('.acupoint-item-header');
      const body = el.querySelector('.acupoint-item-body');

      if (isMatch) {
        el.classList.add('is-expanded', 'active');
        if (header) header.setAttribute('aria-expanded', 'true');
        if (body) body.style.display = 'block';
        el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      } else {
        el.classList.remove('is-expanded', 'active');
        if (header) header.setAttribute('aria-expanded', 'false');
        if (body) body.style.display = 'none';
      }
    });
  }

  _updateRegionPills(currentRegion) {
    const region = currentRegion || 'all';
    if (this.els.regionPills) {
      this.els.regionPills.forEach(pill => {
        if (pill.dataset.region === region) {
          pill.classList.add('active');
        } else {
          pill.classList.remove('active');
        }
      });
    }
  }

  // ============================================================
  // RENDER THÔNG TIN CHẾ ĐỘ 3: TRỊ LIỆU & CHUỖI KINH CÂN
  // ============================================================
  _renderChainInfo(chain) {
    this._updateStageTitle();
    if (chain && this.els.chainSelect) this.els.chainSelect.value = chain.id;
    if (!this.els.chainInfo || !this.els.chainAcupointSection) return;

    if (!chain) {
      this.els.chainInfo.style.display = 'none';
      this.els.chainAcupointSection.style.display = 'none';
      if (this.els.acupointDetailCard) this.els.acupointDetailCard.style.display = 'none';
      return;
    }

    this.els.chainInfo.style.display = 'block';
    this.els.chainAcupointSection.style.display = 'block';

    if (this.els.chainMyofascial) this.els.chainMyofascial.textContent = chain.myofascial_chain_vi || '';
    if (this.els.chainMeridian) this.els.chainMeridian.textContent = chain.meridian_chain_vi || '';
    if (this.els.chainBiomechanics) this.els.chainBiomechanics.textContent = chain.biomechanics_vi || '';
    if (this.els.chainProtocol) this.els.chainProtocol.textContent = chain.treatment_protocol_vi || '';

    // Render danh sách huyệt vị tương tác dạng accordion mở rộng xuống dưới
    if (this.els.chainAcupointsList) {
      this.els.chainAcupointsList.innerHTML = '';
      const pts = chain.acupoints || [];
      const selectedPt = this.appVM.acupunctureVM?.state.selectedAcupoint;

      pts.forEach(pt => {
        const isExpanded = (selectedPt && selectedPt.code === pt.code);
        const item = document.createElement('div');
        item.className = 'acupoint-chain-item' + (isExpanded ? ' is-expanded active' : '');
        item.dataset.code = pt.code;
        item.innerHTML = `
          <div class="acupoint-item-header" role="button" tabindex="0" aria-expanded="${isExpanded}">
            <div class="acupoint-item-main">
              <span class="acupoint-item-code">${pt.code}</span>
              <div class="acupoint-item-titles">
                <div class="acupoint-item-title-row">
                  <span class="acupoint-item-name">${pt.name_vi}</span>
                  ${pt.name_han ? `<span class="acupoint-item-han">(${pt.name_han})</span>` : ''}
                </div>
                <div class="acupoint-item-meridian">${pt.depth_mm || ''}</div>
              </div>
            </div>
            <div class="acupoint-item-meta">
              <span class="acupoint-chevron">${''}</span>
            </div>
          </div>
          <div class="acupoint-item-body">
            <div class="acupoint-detail-grid">
              <div class="acupoint-detail-field">
                <span class="field-label">Định vị giải phẫu</span>
                <span class="field-value">${pt.location_vi || 'Đang cập nhật'}</span>
              </div>
              <div class="acupoint-detail-field">
                <span class="field-label">Độ sâu, hướng kim</span>
                <span class="field-value">${pt.depth_mm || ''}${pt.direction_vi ? ` • Hướng kim: ${pt.direction_vi}` : ''}</span>
              </div>
              <div class="acupoint-detail-field">
                <span class="field-label">Cảm giác đắc khí</span>
                <span class="field-value">${pt.deqi_vi || 'Tê, tức, nặng, căng lan theo kinh lạc (Đắc khí).'}</span>
              </div>
            </div>
            ${pt.safety_vi ? `
              <div class="acupoint-safety-box">
                <div class="safety-label">Lưu ý an toàn</div>
                <div class="safety-text">${pt.safety_vi}</div>
              </div>
            ` : ''}
            <div class="acupoint-card-actions">
              <button type="button" class="btn-focus-3d" data-code="${pt.code}">
                Xem trên mô hình
              </button>
              <button type="button" class="btn-collapse-item" data-code="${pt.code}">
                Thu gọn
              </button>
            </div>
          </div>
        `;

        const header = item.querySelector('.acupoint-item-header');
        if (header) {
          header.addEventListener('click', (e) => {
            e.stopPropagation();
            if (this.appVM?.acupunctureVM) {
              const currentCode = this.appVM.acupunctureVM.state.selectedAcupoint?.code;
              this.appVM.acupunctureVM.selectAcupoint(currentCode === pt.code ? null : pt.code);
            }
          });
          header.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              header.click();
            }
          });
        }

        const btnFocus = item.querySelector('.btn-focus-3d');
        if (btnFocus) {
          btnFocus.addEventListener('click', (e) => {
            e.stopPropagation();
            if (this.sceneVM) this.sceneVM.focusAcupoint(pt.code);
            if (document.body.classList.contains('layout-portrait')) {
              this._setPortraitView('canvas');
              this._showPortraitAcupointPopup(pt);
            }
          });
        }

        const btnCollapse = item.querySelector('.btn-collapse-item');
        if (btnCollapse) {
          btnCollapse.addEventListener('click', (e) => {
            e.stopPropagation();
            if (this.appVM?.acupunctureVM) {
              this.appVM.acupunctureVM.selectAcupoint(null);
            }
          });
        }

        this.els.chainAcupointsList.appendChild(item);
      });
    }
  }

  _renderAcupointDetail(pt) {
    if (this.els.acupointDetailCard) {
      this.els.acupointDetailCard.style.display = 'none';
    }

    if (document.body.classList.contains('layout-portrait') && document.body.dataset.portraitView === 'canvas') {
      if (pt) {
        this._showPortraitAcupointPopup(pt);
      } else {
        this._hidePortraitPopup();
      }
    }

    if (!this.els.chainAcupointsList) return;

    const items = this.els.chainAcupointsList.querySelectorAll('.acupoint-chain-item');
    if (!pt) {
      items.forEach(el => {
        el.classList.remove('is-expanded', 'active');
        const header = el.querySelector('.acupoint-item-header');
        if (header) header.setAttribute('aria-expanded', 'false');
        const body = el.querySelector('.acupoint-item-body');
        if (body) body.style.display = 'none';
      });
      return;
    }

    items.forEach(el => {
      const isMatch = (el.dataset.code === pt.code);
      const header = el.querySelector('.acupoint-item-header');
      const body = el.querySelector('.acupoint-item-body');

      if (isMatch) {
        el.classList.add('is-expanded', 'active');
        if (header) header.setAttribute('aria-expanded', 'true');
        if (body) body.style.display = 'block';
        el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      } else {
        el.classList.remove('is-expanded', 'active');
        if (header) header.setAttribute('aria-expanded', 'false');
        if (body) body.style.display = 'none';
      }
    });
  }

  // ============================================================
  // CHI TIẾT CƠ (BẢNG CLICK CƠ)
  // ============================================================
  _renderMuscleDetail(muscle) {
    if (document.body.classList.contains('layout-portrait') && document.body.dataset.portraitView === 'canvas') {
      if (muscle) {
        this._showPortraitMusclePopup(muscle);
      } else {
        this._hidePortraitPopup();
      }
    }

    if (!this.els.muscleDetailCard) return;

    if (!muscle) {
      this.els.muscleDetailCard.style.display = 'none';
      return;
    }

    this.els.muscleDetailCard.style.display = 'block';
    if (this.els.detailMuscleName) this.els.detailMuscleName.textContent = muscle.name_vi || muscle.id;
    if (this.els.detailMuscleLatin) this.els.detailMuscleLatin.textContent = muscle.name_latin || '';
    if (this.els.detailOrigin) this.els.detailOrigin.textContent = muscle.origin_vi || 'Chưa cập nhật';
    if (this.els.detailInsertion) this.els.detailInsertion.textContent = muscle.insertion_vi || 'Chưa cập nhật';
    if (this.els.detailAction) this.els.detailAction.textContent = muscle.action_vi || 'Chưa cập nhật';
    if (this.els.detailInnervation) this.els.detailInnervation.textContent = muscle.innervation_vi || 'Chưa cập nhật';
    if (this.els.detailBlood) this.els.detailBlood.textContent = muscle.blood_supply_vi || 'Chưa cập nhật';

    if (this.els.detailAcupoints) {
      this.els.detailAcupoints.innerHTML = '';
      if (muscle.acupoints && muscle.acupoints.length > 0) {
        muscle.acupoints.forEach(ref => {
          // MovementViewModel trả về object huyệt đầy đủ, muscles.json chỉ chứa mã
          const code = typeof ref === 'string' ? ref : ref.code;
          const pt = typeof ref === 'string' ? this.appVM.getAcupoint(ref) : ref;
          const li = document.createElement('li');
          li.className = 'acupoint-item';
          li.innerHTML = `
            <span class="acupoint-code">${code}</span>
            <div>
              <span class="acupoint-name">${pt ? pt.name_vi : ''}</span>
              <p class="acupoint-location">${pt ? pt.location_vi : ''}</p>
            </div>
          `;
          this.els.detailAcupoints.appendChild(li);
        });
      } else {
        this.els.detailAcupoints.innerHTML = '<li class="acupoint-item">Không có huyệt vị trực tiếp trên thân cơ</li>';
      }
    }
  }

  _toggleLoading(loading) {
    if (this.els.loadingOverlay) {
      this.els.loadingOverlay.style.display = loading ? 'flex' : 'none';
    }
  }

  _showError(err) {
    if (!err) return;
    alert(err);
  }

  // ============================================================
  // MỤC 1 & MỤC 2: ĐIỀU HƯỚNG CẤP CAO & QUẢN LÝ VIDEO BÀI GIẢNG
  // ============================================================

  /**
   * Chuyển đổi giữa Mục 1 (Mô hình 3D Hệ Đạo Dẫn) và Mục 2 (Video Thuyết Minh Bài Giảng)
   */
  switchTopSection(targetSectionId) {
    document.body.dataset.section = targetSectionId;
    if (targetSectionId === 'section-3d-model') {
      if (this.els.navBtn3D) this.els.navBtn3D.classList.add('active', 'is-active');
      if (this.els.navBtnVideo) this.els.navBtnVideo.classList.remove('active', 'is-active');
      if (this.els.navBtnHelp) this.els.navBtnHelp.classList.remove('active', 'is-active');
      if (this.els.section3DModel) this.els.section3DModel.style.display = 'grid';
      if (this.els.sectionVideoLectures) this.els.sectionVideoLectures.style.display = 'none';
      if (this.els.sectionHelp) this.els.sectionHelp.style.display = 'none';

      // 1. Tự động tạm dừng phát video để tiết kiệm băng thông và CPU khi người dùng quay lại mô hình 3D
      if (this.els.html5VideoPlayer && !this.els.html5VideoPlayer.paused) {
        this.els.html5VideoPlayer.pause();
      }

      // 2. Kích hoạt lại Three.js Render Loop
      if (this.sceneVM) {
        this.sceneVM.setRendering(true);
      }

      // 3. Kích hoạt tính toán lại viewport Three.js sau khi hiện lại canvas
      if (window.dispatchEvent) {
        window.dispatchEvent(new Event('resize'));
      }
    } else if (targetSectionId === 'section-video-lectures') {
      if (this.els.navBtn3D) this.els.navBtn3D.classList.remove('active', 'is-active');
      if (this.els.navBtnVideo) this.els.navBtnVideo.classList.add('active', 'is-active');
      if (this.els.navBtnHelp) this.els.navBtnHelp.classList.remove('active', 'is-active');
      if (this.els.section3DModel) this.els.section3DModel.style.display = 'none';
      if (this.els.sectionVideoLectures) this.els.sectionVideoLectures.style.display = 'grid';
      if (this.els.sectionHelp) this.els.sectionHelp.style.display = 'none';

      // 1. TẠM DỪNG HOÀN TOÀN Three.js Render Loop: giải phóng 100% GPU/CPU cho việc giải mã video
      if (this.sceneVM) {
        this.sceneVM.setRendering(false);
      }
    } else if (targetSectionId === 'section-help') {
      if (this.els.navBtn3D) this.els.navBtn3D.classList.remove('active', 'is-active');
      if (this.els.navBtnVideo) this.els.navBtnVideo.classList.remove('active', 'is-active');
      if (this.els.navBtnHelp) this.els.navBtnHelp.classList.add('active', 'is-active');
      if (this.els.section3DModel) this.els.section3DModel.style.display = 'none';
      if (this.els.sectionVideoLectures) this.els.sectionVideoLectures.style.display = 'none';
      if (this.els.sectionHelp) this.els.sectionHelp.style.display = 'block';

      // 1. Tự động tạm dừng phát video
      if (this.els.html5VideoPlayer && !this.els.html5VideoPlayer.paused) {
        this.els.html5VideoPlayer.pause();
      }

      // 2. Tạm dừng Three.js Render Loop khi đang ở trang Trợ giúp để tiết kiệm tài nguyên
      if (this.sceneVM) {
        this.sceneVM.setRendering(false);
      }

      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  /**
   * Khởi tạo và nạp dữ liệu danh sách bài giảng từ lectures.json
   */
  async _initLectures() {
    try {
      const res = await fetch('./data/lectures.json?v=31.2');
      this.lectures = await res.json();
      this.selectedLectureId = this.lectures.length > 0 ? this.lectures[0].id : null;
      this._renderPlaylist(this.lectures);
      if (this.selectedLectureId) {
        this.selectLecture(this.selectedLectureId);
      }
      // Chưa có video để theo dõi lời giảng thì mở sẵn danh sách chương
      if (this.els.sectionVideoLectures?.classList.contains('no-video')) this.els.btnStabPlaylist?.click();
    } catch (e) {
      console.warn('Chưa nạp được danh mục bài giảng:', e);
    }
  }

  /**
   * Hiển thị danh sách các chương bài giảng lên playlist sidebar
   */
  _renderPlaylist(list) {
    if (!this.els.playlistItemsList) return;
    this.els.playlistItemsList.innerHTML = '';

    if (!list || list.length === 0) {
      this.els.playlistItemsList.innerHTML = '<div style="padding: 12px; color: var(--muted); font-size: 0.8rem; text-align: center;">Không tìm thấy bài giảng phù hợp</div>';
      return;
    }

    list.forEach(lecture => {
      const card = document.createElement('div');
      card.className = `playlist-item-card ${lecture.id === this.selectedLectureId ? 'active' : ''}`;
      card.setAttribute('data-lecture-id', lecture.id);
      
      const hasVideo = Boolean((lecture.shots && lecture.shots.length > 0) || lecture.video_src);
      const badgeText = lecture.shots?.length ? `${lecture.shots.length} đoạn video` : lecture.badge;

      card.innerHTML = `
        <div class="playlist-item-top">
          <span class="playlist-item-chapter">${lecture.chapter}</span>
          <span class="playlist-item-duration">${lecture.duration}</span>
        </div>
        <h4 class="playlist-item-title">${lecture.title}</h4>
        <span class="playlist-item-badge${hasVideo ? ' has-video' : ''}">${badgeText}</span>
      `;
      card.addEventListener('click', () => {
        this.selectLecture(lecture.id);
      });
      this.els.playlistItemsList.appendChild(card);
    });
  }

  /**
   * Chọn và tải bài giảng lên khung phát video và các tab chi tiết
   */
  selectLecture(id) {
    if (!this.lectures) return;
    const lecture = this.lectures.find(l => l.id === id);
    if (!lecture) return;
    this.selectedLectureId = id;
    this.currentLecture = lecture;
    this.currentShotIndex = 0;

    // Cập nhật trạng thái active trong danh sách playlist
    document.querySelectorAll('.playlist-item-card').forEach(card => {
      if (card.getAttribute('data-lecture-id') === id) {
        card.classList.add('active');
      } else {
        card.classList.remove('active');
      }
    });

    // Cập nhật Header khung Video
    if (this.els.videoActiveBadge) this.els.videoActiveBadge.textContent = lecture.chapter;
    if (this.els.videoActiveTitle) this.els.videoActiveTitle.textContent = lecture.title;
    if (this.els.videoActiveDuration) this.els.videoActiveDuration.textContent = lecture.duration;
    if (this.els.videoActiveStatus) this.els.videoActiveStatus.textContent = lecture.shots?.length ? `${lecture.shots.length} đoạn video` : lecture.badge;
    if (this.els.placeholderHeading) this.els.placeholderHeading.textContent = lecture.title;
    if (this.els.placeholderSub) this.els.placeholderSub.textContent = `Mô hình 3D Z-Anatomy & Google Flow • Thời lượng ${lecture.duration} • Thuyết minh 100% Tiếng Việt`;
    if (this.els.ctrlTimeDisplay) this.els.ctrlTimeDisplay.textContent = `00:00 / ${lecture.duration}`;

    // Bài chưa có video: ẩn phụ đề, đồng hồ và các nút chỉ có nghĩa khi đang phát
    const hasVideo = Boolean(lecture.shots?.length || lecture.video_src);
    this.els.sectionVideoLectures?.classList.toggle('no-video', !hasVideo);

    // Kiểm tra cấu hình video / shots của bài giảng
    if (lecture.shots && lecture.shots.length > 0) {
      // Có danh sách shots thực tế (như Chương 1 có 3 shots)
      if (this.els.html5VideoPlayer) {
        this.els.html5VideoPlayer.style.display = 'block';
      }
      if (this.els.videoPlaceholderScreen) {
        this.els.videoPlaceholderScreen.style.display = 'none';
      }
      if (this.els.videoShotsBar) {
        this.els.videoShotsBar.style.display = 'flex';
      }
      if (this.els.videoPlayerToolbar) {
        this.els.videoPlayerToolbar.style.display = 'flex';
      }

      this._renderShotButtons(lecture.shots);
      this.switchShot(0, false);
    } else if (lecture.video_src) {
      // Có file video đơn lẻ
      if (this.els.html5VideoPlayer) {
        this.els.html5VideoPlayer.style.display = 'block';
        this.els.html5VideoPlayer.src = lecture.video_src;
        this.els.html5VideoPlayer.load();
      }
      if (this.els.videoPlaceholderScreen) {
        this.els.videoPlaceholderScreen.style.display = 'none';
      }
      if (this.els.videoShotsBar) {
        this.els.videoShotsBar.style.display = 'none';
      }
      if (this.els.videoPlayerToolbar) {
        this.els.videoPlayerToolbar.style.display = 'none';
      }
    } else {
      // Chưa có video -> Hiển thị Placeholder Graphic
      if (this.els.html5VideoPlayer) {
        this.els.html5VideoPlayer.pause();
        this.els.html5VideoPlayer.removeAttribute('src');
        this.els.html5VideoPlayer.load();
        this.els.html5VideoPlayer.style.display = 'none';
      }
      if (this.els.videoPlaceholderScreen) {
        this.els.videoPlaceholderScreen.style.display = 'flex';
      }
      if (this.els.videoShotsBar) {
        this.els.videoShotsBar.style.display = 'none';
      }
      if (this.els.videoPlayerToolbar) {
        this.els.videoPlayerToolbar.style.display = 'none';
      }
    }

    // Cập nhật Tab 1: Tóm tắt bài giảng
    if (this.els.vtabSummaryText) this.els.vtabSummaryText.textContent = lecture.summary;

    // Cập nhật Tab 2: Phân đoạn Micro-Shots
    this._renderMicroShots(lecture);

    // Cập nhật Tab 3: Transcript thuyết minh
    if (this.els.vtabTranscriptText) {
      this.els.vtabTranscriptText.textContent = `"${lecture.transcript}"`;
    }

    // Nếu bài giảng không có danh sách shots chia nhỏ, cập nhật transcript tổng của bài giảng lên Realtime Panel
    if (!lecture.shots || lecture.shots.length === 0) {
      this._renderRealtimeTranscript(lecture);
    }
  }

  /**
   * Tạo các nút chọn Shot trên thanh điều khiển
   */
  _renderShotButtons(shots) {
    if (!this.els.videoShotsButtonsRow) return;
    this.els.videoShotsButtonsRow.innerHTML = '';

    shots.forEach((shot, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `video-shot-btn ${idx === this.currentShotIndex ? 'active' : ''}`;
      btn.setAttribute('data-shot-index', idx);
      btn.innerHTML = `
        <span>${shot.shot_num || `Shot ${idx + 1}`}</span>
        <span class="vshot-btn-time">${shot.duration || ''}</span>
      `;
      btn.addEventListener('click', () => {
        this.switchShot(idx, true);
      });
      this.els.videoShotsButtonsRow.appendChild(btn);
    });
  }

  /**
   * Chuyển đổi và phát một Shot video cụ thể
   */
  switchShot(index, autoPlay = false) {
    if (!this.currentLecture || !this.currentLecture.shots) return;
    if (index < 0 || index >= this.currentLecture.shots.length) return;

    this.currentShotIndex = index;
    const shot = this.currentLecture.shots[index];

    // Cập nhật video player
    if (this.els.html5VideoPlayer && shot.video_src) {
      const currentSrc = this.els.html5VideoPlayer.getAttribute('src');
      if (currentSrc !== shot.video_src) {
        this.els.html5VideoPlayer.src = shot.video_src;
        this.els.html5VideoPlayer.load();
      }
      if (autoPlay) {
        this.els.html5VideoPlayer.play().catch(e => console.log('Autoplay deferred:', e));
      }
    }

    // Cập nhật trạng thái active của Shot buttons
    if (this.els.videoShotsButtonsRow) {
      this.els.videoShotsButtonsRow.querySelectorAll('.video-shot-btn').forEach((btn, idx) => {
        if (idx === index) {
          btn.classList.add('active');
        } else {
          btn.classList.remove('active');
        }
      });
    }

    // Cập nhật nhãn shot đang phát
    if (this.els.videoShotActiveLabel) {
      this.els.videoShotActiveLabel.textContent = `Đang phát: ${shot.title} (${shot.duration})`;
    }

    // Cập nhật toolbar
    if (this.els.vtoolbarShotInfo) {
      this.els.vtoolbarShotInfo.textContent = `Đoạn ${index + 1} / ${this.currentLecture.shots.length}`;
    }
    if (this.els.btnPrevShot) {
      this.els.btnPrevShot.disabled = (index <= 0);
    }
    if (this.els.btnNextShot) {
      this.els.btnNextShot.disabled = (index >= this.currentLecture.shots.length - 1);
    }

    // Cập nhật Transcript Tab với lời bình của Shot hiện tại
    if (this.els.vtabTranscriptText && shot.transcript) {
      this.els.vtabTranscriptText.textContent = `"${shot.transcript}"`;
    }

    // Highlight micro-shot tương ứng trong Tab 2
    if (this.els.vtabShotsList) {
      this.els.vtabShotsList.querySelectorAll('.vshot-item').forEach((item, idx) => {
        if (idx === index) {
          item.classList.add('active-playing-shot');
        } else {
          item.classList.remove('active-playing-shot');
        }
      });
    }

    // Cập nhật Realtime Transcript Panel bên cạnh video
    this._renderRealtimeTranscript(shot);
  }

  /**
   * Hiển thị danh sách Micro-Shots kèm nút tương tác xem trực tiếp
   */
  _renderMicroShots(lecture) {
    if (!this.els.vtabShotsList) return;
    this.els.vtabShotsList.innerHTML = '';
    if (!lecture.micro_shots || lecture.micro_shots.length === 0) return;

    lecture.micro_shots.forEach((s, idx) => {
      const item = document.createElement('div');
      item.className = `vshot-item ${idx === this.currentShotIndex && lecture.shots ? 'active-playing-shot' : ''}`;
      
      const hasActionBtn = lecture.shots && lecture.shots[idx];
      const actionHtml = hasActionBtn
        ? `<div class="vshot-action">
             <button type="button" class="vshot-play-btn" data-shot-idx="${idx}">
               Xem đoạn này (${lecture.shots[idx].duration})
             </button>
           </div>`
        : '';

      item.innerHTML = `
        <span class="vshot-time-badge">${s.time}</span>
        <div class="vshot-details">
          <span class="vshot-name">${s.shot}</span>
          <p class="vshot-desc">${s.desc}</p>
          ${actionHtml}
        </div>
      `;

      if (hasActionBtn) {
        const playBtn = item.querySelector('.vshot-play-btn');
        if (playBtn) {
          playBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.switchShot(idx, true);
            if (this.els.videoScreenContainer) {
              this.els.videoScreenContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
          });
        }
      }

      this.els.vtabShotsList.appendChild(item);
    });
  }

  /**
   * Lọc danh sách bài giảng theo từ khóa tìm kiếm
   */
  filterPlaylist(query) {
    if (!this.lectures) return;
    const q = (query || '').toLowerCase().trim();
    if (!q) {
      this._renderPlaylist(this.lectures);
      return;
    }
    const filtered = this.lectures.filter(l => 
      l.title.toLowerCase().includes(q) || 
      l.chapter.toLowerCase().includes(q) || 
      l.summary.toLowerCase().includes(q)
    );
    this._renderPlaylist(filtered);
  }

  /**
   * Định dạng số giây thành chuỗi MM:SS (ví dụ 75s -> 01:15)
   */
  _formatSecondsToMMSS(sec) {
    if (isNaN(sec) || sec < 0) return '00:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  /**
   * Render danh sách các câu thoại đồng bộ thời gian thực cho Shot hiện tại (Word-for-Word)
   */
  _renderRealtimeTranscript(shot) {
    if (!this.els.rtCuesList) return;
    this.els.rtCuesList.innerHTML = '';

    if (!shot) return;

    // Cập nhật tiêu đề Shot tại header Realtime Transcript
    if (this.els.rtCurrentShotTitle) {
      this.els.rtCurrentShotTitle.textContent = shot.title || shot.shot || 'Bài Giảng Cơ Sinh Học';
    }

    const cues = shot.timed_cues || [];
    this._currentCues = cues;
    this._activeCueIndex = -1;

    if (cues.length === 0) {
      // Nếu chưa có timed_cues chi tiết, hiển thị toàn bộ transcript thành 1 khối cue
      const singleText = shot.transcript || shot.desc || 'Đang cập nhật lời thuyết minh...';
      const emptyItem = document.createElement('div');
      emptyItem.className = 'rt-cue-item active-cue';
      emptyItem.setAttribute('data-start', '0');
      emptyItem.setAttribute('data-end', '9999');
      emptyItem.setAttribute('data-cue-idx', '0');
      emptyItem.innerHTML = `
        <div class="rt-cue-header">
          <span class="rt-cue-time">00:00 - ${shot.duration || ''}</span>
          <div class="rt-cue-tags">
            <span class="rt-cue-shotcode">${shot.shot_num || 'Toàn bài'}</span>
            
          </div>
        </div>
        <h5 class="rt-cue-title">${shot.title || 'Thuyết Minh Sư Phạm'}</h5>
        <p class="rt-cue-text">${singleText}</p>
      `;
      this.els.rtCuesList.appendChild(emptyItem);

      // Cập nhật hộp Subtitle
      if (this.els.rtSubtitleCueCode) this.els.rtSubtitleCueCode.textContent = shot.shot_num || 'Toàn bài';
      if (this.els.rtSubtitleDisplayText) this.els.rtSubtitleDisplayText.textContent = `"${singleText}"`;
      if (this.els.rtSubtitleProgressFill) this.els.rtSubtitleProgressFill.style.width = '0%';
      return;
    }

    // Cập nhật khởi tạo Live Subtitle Box với câu đầu tiên (chính xác word-for-word)
    if (this.els.rtSubtitleCueCode) this.els.rtSubtitleCueCode.textContent = cues[0].shot_code || 'Shot 1a';
    if (this.els.rtSubtitleDisplayText) this.els.rtSubtitleDisplayText.textContent = `"${cues[0].text}"`;
    if (this.els.rtSubtitleProgressFill) this.els.rtSubtitleProgressFill.style.width = '0%';

    // Render từng cue theo từng micro-shot
    cues.forEach((cue, idx) => {
      const item = document.createElement('div');
      item.className = `rt-cue-item ${idx === 0 ? 'active-cue' : ''}`;
      item.setAttribute('data-start', cue.start);
      item.setAttribute('data-end', cue.end);
      item.setAttribute('data-cue-idx', idx);

      const startTimeFormatted = this._formatSecondsToMMSS(cue.start);
      const endTimeFormatted = this._formatSecondsToMMSS(cue.end);

      item.innerHTML = `
        <div class="rt-cue-header">
          <span class="rt-cue-time">${startTimeFormatted} - ${endTimeFormatted}</span>
          <div class="rt-cue-tags">
            <span class="rt-cue-shotcode">${cue.shot_code || `Phân đoạn ${idx + 1}`}</span>
            
          </div>
        </div>
        <h5 class="rt-cue-title">${cue.title || `Luận Điểm ${idx + 1}`}</h5>
        <p class="rt-cue-text">${cue.text}</p>
      `;

      // Nhấn vào câu thoại để tua video tới mốc thời gian đó
      item.addEventListener('click', () => {
        if (this.els.html5VideoPlayer) {
          this.els.html5VideoPlayer.currentTime = cue.start;
          this.els.html5VideoPlayer.play().catch(e => console.log('Play on click cue:', e));
        }
      });

      this.els.rtCuesList.appendChild(item);
    });

    // Reset badge thời gian hiện tại
    if (this.els.rtCurrentTimeBadge) {
      this.els.rtCurrentTimeBadge.textContent = `00:00 / ${shot.duration || '01:10'}`;
    }
  }

  /**
   * Đồng bộ highlight câu thoại và phụ đề Subtitle (Word-for-Word, tĩnh, không hiệu ứng nhảy chữ)
   */
  _syncRealtimeTranscript() {
    if (!this.els.html5VideoPlayer) return;
    const currentTime = this.els.html5VideoPlayer.currentTime;
    const duration = this.els.html5VideoPlayer.duration || 0;

    // Cập nhật badge thời gian
    if (this.els.rtCurrentTimeBadge) {
      const curStr = this._formatSecondsToMMSS(currentTime);
      const durStr = duration > 0 ? this._formatSecondsToMMSS(duration) : (this.currentLecture?.shots?.[this.currentShotIndex]?.duration || '01:10');
      this.els.rtCurrentTimeBadge.textContent = `${curStr} / ${durStr}`;
    }

    const cues = this._currentCues || [];
    if (!cues || cues.length === 0) return;

    // Tìm cue khớp với currentTime
    let activeCue = null;
    let activeIdx = -1;

    for (let i = 0; i < cues.length; i++) {
      const c = cues[i];
      const isLast = (i === cues.length - 1);
      if (currentTime >= c.start && (currentTime < c.end || (isLast && currentTime >= c.start))) {
        activeCue = c;
        activeIdx = i;
        break;
      }
    }

    if (!activeCue) {
      if (this.els.rtSubtitleProgressFill) this.els.rtSubtitleProgressFill.style.width = '0%';
      return;
    }

    // Khi chuyển sang câu thoại mới (cue thay đổi)
    if (this._activeCueIndex !== activeIdx) {
      this._activeCueIndex = activeIdx;

      // Cập nhật class active trên các thẻ cue
      const cueItems = document.querySelectorAll('.rt-cue-item');
      cueItems.forEach((item, idx) => {
        if (idx === activeIdx) {
          item.classList.add('active-cue');
          if (this.els.chkRtAutoScroll && this.els.chkRtAutoScroll.checked) {
            item.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        } else {
          item.classList.remove('active-cue');
        }
      });

      // Cập nhật nội dung câu thoại cho Live Subtitle Box (đúng y nguyên văn word-for-word)
      if (this.els.rtSubtitleCueCode) {
        this.els.rtSubtitleCueCode.textContent = activeCue.shot_code || `Shot ${activeIdx + 1}`;
      }
      if (this.els.rtSubtitleDisplayText) {
        this.els.rtSubtitleDisplayText.textContent = `"${activeCue.text}"`;
      }
    }

    // Cập nhật tiến độ chạy thanh progress bar mỏng êm dịu
    const shotDuration = Math.max(1, activeCue.end - activeCue.start);
    const elapsed = currentTime - activeCue.start;
    const progress = Math.min(1, Math.max(0, elapsed / shotDuration));

    if (this.els.rtSubtitleProgressFill) {
      this.els.rtSubtitleProgressFill.style.width = `${Math.min(100, Math.round(progress * 100))}%`;
    }
  }

  // ============================================================
  // MOBILE PORTRAIT & COMPACT LANDSCAPE UX CONTROLLER
  // ============================================================
  _initPortraitLayout() {
    const mq = window.matchMedia('(max-width: 820px) and (orientation: portrait)');
    const applyOrientationClass = () => {
      const isPortrait = mq.matches;
      document.body.classList.toggle('layout-portrait', isPortrait);
      document.body.classList.toggle('layout-landscape', !isPortrait);
      document.body.dataset.activeMode = this.appVM?.state?.activeMode || 'kinematics';
      if (!isPortrait) {
        this._setPortraitPopupOpen(false);
      }
    };

    applyOrientationClass();
    if (mq.addEventListener) {
      mq.addEventListener('change', applyOrientationClass);
    } else if (mq.addListener) {
      mq.addListener(applyOrientationClass);
    }
    window.addEventListener('resize', applyOrientationClass);

    this._setPortraitView('canvas');
    this._setPortraitPopupOpen(false);

    // Toggle ẩn/hiện toàn màn hình bảng điều khiển (nút tròn mũi tên kép đỏ-trắng)
    if (this.els.portraitPanelToggleBtn) {
      this.els.portraitPanelToggleBtn.addEventListener('click', () => {
        const isExpanded = (document.body.dataset.portraitView === 'panel');
        this._setPortraitView(isExpanded ? 'canvas' : 'panel');
      });
    }

    // Nút đóng popup 1/3 dưới ở Portrait
    if (this.els.portraitPopupClose) {
      this.els.portraitPopupClose.addEventListener('click', () => {
        this._hidePortraitPopup();
        const activeMode = this.appVM?.state?.activeMode;
        if (activeMode === 'acupoints' && this.appVM?.acupointMapVM) {
          this.appVM.acupointMapVM.selectAcupoint(null);
        } else if (activeMode === 'therapy' && this.appVM?.acupunctureVM) {
          this.appVM.acupunctureVM.selectAcupoint(null);
        } else if (this.appVM?.movementVM) {
          this.appVM.movementVM.selectMuscleForDetail(null);
        }
      });
    }

    // Thu gọn / mở rộng bảng Chú giải khi bấm vào tiêu đề trên màn hình nhỏ
    document.querySelectorAll('.viewport-legend-card .viewport-legend-header').forEach(header => {
      header.addEventListener('click', () => {
        if (window.innerWidth <= 960) {
          const card = header.closest('.viewport-legend-card');
          if (card) card.classList.toggle('is-legend-collapsed');
        }
      });
    });

    // Chạm ra vùng trống trên 3D sẽ đóng popup ở Portrait
    if (this.els.threeContainer) {
      this.els.threeContainer.addEventListener('canvas:empty-tap', () => {
        if (document.body.classList.contains('layout-portrait')) {
          this._hidePortraitPopup();
        }
      });
    }
  }

  _setPortraitView(viewName) {
    const isPanel = (viewName === 'panel');
    document.body.dataset.portraitView = isPanel ? 'panel' : 'canvas';
    if (this.els.portraitPanelToggleBtn) {
      this.els.portraitPanelToggleBtn.setAttribute('aria-expanded', isPanel ? 'true' : 'false');
      this.els.portraitPanelToggleBtn.setAttribute('aria-label', isPanel ? 'Thu gọn bảng điều khiển' : 'Mở bảng điều khiển');
    }
    if (isPanel) {
      this._setPortraitPopupOpen(false);
    }
  }

  _setPortraitPopupOpen(isOpen) {
    document.body.dataset.portraitPopup = isOpen ? 'open' : 'closed';
    if (this.els.portraitPopup) {
      this.els.portraitPopup.classList.toggle('open', isOpen);
      this.els.portraitPopup.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
    }
  }

  _hidePortraitPopup() {
    this._setPortraitPopupOpen(false);
  }

  _showPortraitAcupointPopup(pt) {
    if (!pt || !this.els.portraitPopup) return;
    if (this.els.portraitPopupBadge) {
      this.els.portraitPopupBadge.textContent = pt.code || '';
      this.els.portraitPopupBadge.style.display = pt.code ? 'inline-block' : 'none';
    }
    if (this.els.portraitPopupTitle) {
      const han = pt.name_han_viet || pt.name_han || '';
      this.els.portraitPopupTitle.textContent = `${pt.name_vi || ''}${han ? ` (${han})` : ''}`;
    }
    if (this.els.portraitPopupSub) {
      this.els.portraitPopupSub.textContent = pt.meridian_vi || pt.region_vi || '';
    }
    if (this.els.portraitPopupContent) {
      this.els.portraitPopupContent.innerHTML = `
        <div class="acupoint-detail-field"><span class="field-label">Định vị giải phẫu</span> <span class="field-value">${pt.location_vi || 'Đang cập nhật'}</span></div>
        <div class="acupoint-detail-field"><span class="field-label">Độ sâu, hướng kim</span> <span class="field-value">${pt.depth_mm || ''}${pt.direction_vi ? ` • ${pt.direction_vi}` : ''}</span></div>
        <div class="acupoint-detail-field"><span class="field-label">Cảm giác đắc khí</span> <span class="field-value">${pt.deqi_vi || 'Tê, tức, nặng, căng lan theo kinh lạc.'}</span></div>
        ${pt.indications_vi ? `<div class="acupoint-detail-field"><span class="field-label">Chỉ định</span> <span class="field-value">${pt.indications_vi}</span></div>` : ''}
        ${pt.safety_vi ? `
          <div class="acupoint-safety-box">
            <div class="safety-label">Lưu ý an toàn</div>
            <div class="safety-text">${pt.safety_vi}</div>
          </div>
        ` : ''}
      `;
    }
    this._setPortraitPopupOpen(true);
  }

  _showPortraitMusclePopup(muscle) {
    if (!muscle || !this.els.portraitPopup) return;
    if (this.els.portraitPopupBadge) {
      this.els.portraitPopupBadge.style.display = 'none';
    }
    if (this.els.portraitPopupTitle) {
      this.els.portraitPopupTitle.textContent = muscle.name_vi || muscle.id || 'Cơ giải phẫu';
    }
    if (this.els.portraitPopupSub) {
      this.els.portraitPopupSub.textContent = muscle.name_latin || '';
    }
    if (this.els.portraitPopupContent) {
      const acupointTags = (muscle.acupoints || []).map(ref => {
        const code = typeof ref === 'string' ? ref : ref.code;
        const pt = typeof ref === 'string' ? this.appVM?.getAcupoint(ref) : ref;
        return `<span class="acupoint-item-code">${code}${pt ? ` ${pt.name_vi}` : ''}</span>`;
      }).join('');

      this.els.portraitPopupContent.innerHTML = `
        <div class="acupoint-detail-field"><span class="field-label">Nguyên ủy</span> <span class="field-value">${muscle.origin_vi || 'Chưa cập nhật'}</span></div>
        <div class="acupoint-detail-field"><span class="field-label">Bám tận</span> <span class="field-value">${muscle.insertion_vi || 'Chưa cập nhật'}</span></div>
        <div class="acupoint-detail-field"><span class="field-label">Động tác</span> <span class="field-value">${muscle.action_vi || 'Chưa cập nhật'}</span></div>
        <div class="acupoint-detail-field"><span class="field-label">Thần kinh chi phối</span> <span class="field-value">${muscle.innervation_vi || 'Chưa cập nhật'}</span></div>
        ${acupointTags ? `<div class="acupoint-detail-field"><span class="field-label">Huyệt liên quan</span> ${acupointTags}</div>` : ''}
      `;
    }
    this._setPortraitPopupOpen(true);
  }
}


