$(function(){
  // assign random room photos
  try{
  // Build pools and prefer JPG files, with fallbacks where needed
    function makeCandidates(baseName){
  // prefer JPG now, then typo variant, then placeholder
  return [STATIC_URL + 'images/' + baseName + '.jpg', STATIC_URL + 'images/' + baseName + 'jpg.jpg', STATIC_URL + 'images/placeholder.jpg'];
    }

    var pools = {
      1: makeCandidates('room1'), // Standard
      2: makeCandidates('room3'), // Deluxe (first image of pool)
      3: makeCandidates('room5')  // Suite
    };

    // Maintain an index per pool and cycle every 5s
    var poolIdx = {};
    for (var k in pools) { poolIdx[k] = Math.floor(Math.random() * pools[k].length); }

  // Try to load the first available candidate
    function tryCandidates(imgEl, candidates, idx){
      if(idx >= candidates.length){
        return; // nothing to do
      }
      var url = candidates[idx];
      // Create a quick Image to probe
      var probe = new Image();
      probe.onload = function(){ $(imgEl).attr('src', url); };
      probe.onerror = function(){ tryCandidates(imgEl, candidates, idx + 1); };
      probe.src = url;
    }

    function assignByType(){
      $('.card img[data-room-id]').each(function(){
        var rid = parseInt($(this).data('room-id')) || 1;
        var pool = pools[rid] || pools[1];
        var idx = poolIdx[rid] % (pool.length);
        // rotate within the pool by choosing base index + idx and mapping to candidates
        var base = pool[idx];
        // base is a candidate list first item; compute basename
        // find which baseName this pool corresponds to by pattern matching
        // For simplicity, assemble candidates for the selected base name again
        var basenameMatch = (base.match(/room(\d+)/) || [null,''])[1] || 'room1';
        var candidates = makeCandidates('room' + basenameMatch);
        tryCandidates(this, candidates, 0);
      });
    }

    // initial assignment
    assignByType();

    // every 5 seconds advance each pool index and reassign images
    setInterval(function(){
      for (var k in poolIdx){
        poolIdx[k] = (poolIdx[k] + 1) % pools[k].length;
      }
      assignByType();
    }, 5000);
  } catch(e){
    console.warn('Could not assign room images by type', e);
  }

  // Select room button fills the select
  $(document).on('click', '.select-room', function(){
    var id = $(this).data('room-id');
    $('#room_id').val(id).focus();
    $('html,body').animate({scrollTop: $('#booking').offset().top - 20}, 400);
  });

  // Preselect room from query param (e.g., /?room_id=2)
  try{
    var params = new URLSearchParams(window.location.search);
    var qroom = params.get('room_id');
    if(qroom){
      $('#room_id').val(qroom);
      setTimeout(function(){
        $('html,body').animate({scrollTop: $('#booking').offset().top - 20}, 400);
      }, 200);
    }
  } catch(e){ /* ignore */ }

  // Smooth scroll if URL contains #booking
  try{
    if(window.location.hash === '#booking'){
      setTimeout(function(){ $('html,body').animate({scrollTop: $('#booking').offset().top - 20}, 400); }, 150);
    }

    // Ensure clicking any anchor to #booking smooth-scrolls
    $(document).on('click', 'a[href$="#booking"]', function(e){
      var target = $('#booking');
      // If the booking section exists on this page, intercept and smooth-scroll.
      // Otherwise allow the anchor to navigate (e.g., from /rooms -> /#booking).
      if(target.length){
        e.preventDefault();
        $('html,body').animate({scrollTop: target.offset().top - 20}, 400);
        // update url without reloading
        history.pushState(null, '', $(this).attr('href'));
      }
    });
  } catch(e){ /* ignore */ }

  // Bootstrap custom validation
  var form = document.getElementById('bookingForm');
  if(form){
    form.addEventListener('submit', function(event){
      var email = $('#email').val();
      var pwd = $('#password').val();
      var valid = true;

      if(!email.match(/^[^@\s]+@[^@\s]+\.[^@\s]+$/)){
        valid = false;
        $('#email').addClass('is-invalid');
      } else { $('#email').removeClass('is-invalid'); }

      // Example password strength check if password field exists
      if(pwd !== undefined){
        if(pwd && pwd.length < 6){
          valid = false;
          $('#password').addClass('is-invalid');
        } else { $('#password').removeClass('is-invalid'); }
      }

      if(!form.checkValidity() || !valid){
        event.preventDefault();
        event.stopPropagation();
        $(form).addClass('was-validated');
        // show a small alert
        if(!valid){
          if($('#formAlert').length === 0){
            $('<div id="formAlert" class="alert alert-danger mt-3">Please fix the errors highlighted in the form.</div>').insertAfter(form);
          }
        }
      }
    }, false);
  }
});
