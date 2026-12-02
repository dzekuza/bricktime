import { useId, useRef, type SVGProps } from "react"
import gsap from "gsap"
import { useGSAP } from "@gsap/react"

gsap.registerPlugin(useGSAP)

const MOUTH_CAVITY_PATH =
  "M215.085 97.2441C215.085 97.2441 195.587 104.131 178.277 102.284C160.967 100.436 150.937 94.4052 146.096 89.4875C144.647 102.135 148.644 126.319 176.153 128.286C210.539 130.745 215.085 97.2441 215.085 97.2441Z"

export interface AnimatedMascotProps extends SVGProps<SVGSVGElement> {
  /** Play an excited hop + blink on hover/click (default: true). */
  interactive?: boolean
}

export default function AnimatedMascot({
  interactive = true,
  className,
  ...props
}: AnimatedMascotProps) {
  const uid = useId().replace(/:/g, "")
  const svgRef = useRef<SVGSVGElement>(null)
  const bodyRef = useRef<SVGGElement>(null)
  const shadowLeftRef = useRef<SVGPathElement>(null)
  const shadowRightRef = useRef<SVGPathElement>(null)
  const eyesRef = useRef<SVGGElement>(null)
  const pupilLeftRef = useRef<SVGPathElement>(null)
  const pupilRightRef = useRef<SVGPathElement>(null)
  const mouthRef = useRef<SVGGElement>(null)
  const tongueRef = useRef<SVGPathElement>(null)

  const maskRightEye = `mascot-eye-r-${uid}`
  const maskLeftEye = `mascot-eye-l-${uid}`
  const maskMouthStroke = `mascot-mouth-s-${uid}`
  const maskMouthClip = `mascot-mouth-c-${uid}`

  useGSAP(
    (_ctx, contextSafe) => {
      const mm = gsap.matchMedia()

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.set(bodyRef.current, {
          svgOrigin: "158 278",
          y: 0,
          rotation: -0.8,
          scaleX: 1.025,
          scaleY: 0.975,
        })
        gsap.set(shadowLeftRef.current, {
          svgOrigin: "82 276",
          scaleX: 1.05,
          opacity: 1,
        })
        gsap.set(shadowRightRef.current, {
          svgOrigin: "180 276",
          scaleX: 1.05,
          opacity: 1,
        })
        gsap.set(eyesRef.current, { svgOrigin: "185 46" })
        gsap.set(mouthRef.current, { svgOrigin: "180 106" })
        gsap.set(tongueRef.current, { svgOrigin: "176 125" })

        // Rubber-hose two-step cartoon bounce loop (1.6s)
        const walkTl = gsap.timeline({ repeat: -1 })
        walkTl
          .addLabel("step1Lift", 0)
          .to(
            bodyRef.current,
            {
              y: -11,
              rotation: -2.4,
              scaleX: 0.98,
              scaleY: 1.03,
              duration: 0.4,
              ease: "sine.out",
            },
            "step1Lift"
          )
          .to(
            [shadowLeftRef.current, shadowRightRef.current],
            {
              scaleX: 0.86,
              opacity: 0.72,
              duration: 0.4,
              ease: "sine.out",
            },
            "step1Lift"
          )
          .to(
            mouthRef.current,
            {
              scaleY: 1.05,
              scaleX: 0.98,
              duration: 0.4,
              ease: "sine.out",
            },
            "step1Lift"
          )
          .to(
            tongueRef.current,
            {
              y: -2.5,
              rotation: -3,
              duration: 0.4,
              ease: "sine.out",
            },
            "step1Lift"
          )
          .addLabel("step1Land", 0.4)
          .to(
            bodyRef.current,
            {
              y: 0,
              rotation: 0.9,
              scaleX: 1.03,
              scaleY: 0.97,
              duration: 0.4,
              ease: "sine.in",
            },
            "step1Land"
          )
          .to(
            [shadowLeftRef.current, shadowRightRef.current],
            {
              scaleX: 1.06,
              opacity: 1,
              duration: 0.4,
              ease: "sine.in",
            },
            "step1Land"
          )
          .to(
            mouthRef.current,
            {
              scaleY: 0.96,
              scaleX: 1.02,
              duration: 0.4,
              ease: "sine.in",
            },
            "step1Land"
          )
          .to(
            tongueRef.current,
            {
              y: 1.5,
              rotation: 2.5,
              duration: 0.4,
              ease: "sine.in",
            },
            "step1Land"
          )
          .addLabel("step2Lift", 0.8)
          .to(
            bodyRef.current,
            {
              y: -9,
              rotation: 2.2,
              scaleX: 0.985,
              scaleY: 1.025,
              duration: 0.4,
              ease: "sine.out",
            },
            "step2Lift"
          )
          .to(
            [shadowLeftRef.current, shadowRightRef.current],
            {
              scaleX: 0.89,
              opacity: 0.76,
              duration: 0.4,
              ease: "sine.out",
            },
            "step2Lift"
          )
          .to(
            mouthRef.current,
            {
              scaleY: 1.04,
              scaleX: 0.99,
              duration: 0.4,
              ease: "sine.out",
            },
            "step2Lift"
          )
          .to(
            tongueRef.current,
            {
              y: -2,
              rotation: 3,
              duration: 0.4,
              ease: "sine.out",
            },
            "step2Lift"
          )
          .addLabel("step2Land", 1.2)
          .to(
            bodyRef.current,
            {
              y: 0,
              rotation: -0.8,
              scaleX: 1.025,
              scaleY: 0.975,
              duration: 0.4,
              ease: "sine.in",
            },
            "step2Land"
          )
          .to(
            [shadowLeftRef.current, shadowRightRef.current],
            {
              scaleX: 1.05,
              opacity: 1,
              duration: 0.4,
              ease: "sine.in",
            },
            "step2Land"
          )
          .to(
            mouthRef.current,
            {
              scaleY: 1,
              scaleX: 1,
              duration: 0.4,
              ease: "sine.in",
            },
            "step2Land"
          )
          .to(
            tongueRef.current,
            {
              y: 0,
              rotation: 0,
              duration: 0.4,
              ease: "sine.in",
            },
            "step2Land"
          )

        // Crisp cartoon blinks + playful pie-cut pupil glances (4.8s cycle)
        const gazeTl = gsap.timeline({ repeat: -1 })
        const pupils = [pupilLeftRef.current, pupilRightRef.current]

        gazeTl
          .to(eyesRef.current, { scaleY: 0.08, duration: 0.065, ease: "power2.in" }, 1.1)
          .to(eyesRef.current, { scaleY: 1, duration: 0.09, ease: "power2.out" }, 1.165)
          .to(pupils, { x: 3.5, y: -2, duration: 0.22, ease: "power2.out" }, 1.2)
          .to(pupils, { x: -3, y: 1.5, duration: 0.26, ease: "power2.inOut" }, 2.5)
          // Double blink
          .to(eyesRef.current, { scaleY: 0.08, duration: 0.06, ease: "power2.in" }, 3.5)
          .to(eyesRef.current, { scaleY: 1, duration: 0.08, ease: "power2.out" }, 3.56)
          .to(eyesRef.current, { scaleY: 0.08, duration: 0.06, ease: "power2.in" }, 3.7)
          .to(eyesRef.current, { scaleY: 1, duration: 0.09, ease: "power2.out" }, 3.76)
          .to(pupils, { x: 0, y: 0, duration: 0.25, ease: "power2.inOut" }, 3.75)
          .set({}, {}, 4.8)
      })

      const svgEl = svgRef.current
      if (!interactive || !svgEl || !contextSafe) return

      const onInteract = contextSafe(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
        gsap.fromTo(
          eyesRef.current,
          { scaleY: 1 },
          {
            scaleY: 0.08,
            duration: 0.06,
            yoyo: true,
            repeat: 1,
            overwrite: "auto",
          }
        )
        gsap.fromTo(
          mouthRef.current,
          { scale: 1 },
          {
            scale: 1.12,
            duration: 0.16,
            yoyo: true,
            repeat: 1,
            ease: "back.out(2)",
            overwrite: "auto",
          }
        )
      })

      svgEl.addEventListener("mouseenter", onInteract)
      svgEl.addEventListener("click", onInteract)

      return () => {
        svgEl.removeEventListener("mouseenter", onInteract)
        svgEl.removeEventListener("click", onInteract)
      }
    },
    { dependencies: [interactive], scope: svgRef }
  )

  return (
    <svg
      ref={svgRef}
      viewBox="-12 -18 298 314"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...props}
    >
      <defs>
        <mask id={maskRightEye}>
          <path
            d="M227.507 42.962C228.456 63.7849 219.254 81.12 206.952 81.681C194.65 82.2421 183.908 65.8166 182.958 44.9938C182.008 24.1709 191.211 6.83582 203.513 6.27476C215.815 5.7137 226.557 22.1391 227.507 42.962Z"
            fill="white"
          />
        </mask>
        <mask id={maskLeftEye}>
          <path
            d="M186.917 43.7511C187.867 64.5739 178.664 81.909 166.362 82.4701C154.06 83.0311 143.318 66.6057 142.368 45.7828C141.418 24.96 150.621 7.62488 162.923 7.06382C175.225 6.50276 185.967 22.9282 186.917 43.7511Z"
            fill="white"
          />
        </mask>
        <mask
          id={maskMouthStroke}
          maskUnits="userSpaceOnUse"
          x="138.452"
          y="66.0786"
          width="88.7718"
          height="73.6325"
        >
          <rect
            fill="white"
            x="138.452"
            y="66.0786"
            width="88.7718"
            height="73.6325"
          />
          <path d={MOUTH_CAVITY_PATH} fill="black" />
        </mask>
        <mask
          id={maskMouthClip}
          style={{ maskType: "alpha" }}
          maskUnits="userSpaceOnUse"
          x="145"
          y="89"
          width="71"
          height="40"
        >
          <path
            d="M215.087 97.2459C215.087 97.2459 195.589 104.133 178.279 102.286C160.969 100.438 154.201 93.9834 146.098 89.4893C144.649 102.137 148.646 126.321 176.155 128.288C210.541 130.747 215.087 97.2459 215.087 97.2459Z"
            fill="black"
          />
        </mask>
      </defs>

      {/* Ground shadows */}
      <path
        ref={shadowRightRef}
        d="M210.235 288.003C146.765 288.003 92.8821 264.201 207.26 264.201L210.235 288.003Z"
        fill="#001821"
      />
      <path
        ref={shadowLeftRef}
        d="M119.333 287.341C19.5524 287.341 -67.4707 264.201 112.342 264.201L119.333 287.341Z"
        fill="#001821"
      />

      {/* Mascot body */}
      <g ref={bodyRef}>
        <path
          d="M122.657 227.673C122.036 229.274 121.076 230.368 119.813 230.727C118.412 231.127 116.846 230.558 115.322 229.259C115.322 229.259 115.322 229.259 115.317 229.259C115.101 229.336 110.097 231.066 105.831 231.225C107.731 232.688 109.707 234.53 111.236 236.717C127.379 235.547 140.308 240.613 146.129 251.232C154.429 266.374 145.96 292.213 105.667 284.683C65.3749 277.153 65.031 244.39 73.7568 224.886C82.4825 205.381 109.096 206.064 109.096 206.064C109.712 204.509 110.661 203.446 111.898 203.092C113.176 202.723 114.593 203.164 115.984 204.221C114.793 204.555 114.111 204.729 114.111 204.729C112.037 205.32 111.857 211.053 113.71 217.525C115.563 223.998 118.751 228.766 120.824 228.171C120.824 228.171 121.481 228.007 122.657 227.673Z"
          fill="#F5F1EB"
        />
        <path
          d="M146.69 191.604L157.346 212.68C143.882 221.256 127.971 226.179 122.658 227.678C121.483 228.011 120.826 228.175 120.826 228.175C118.752 228.771 115.565 224.002 113.712 217.53C111.859 211.058 112.039 205.324 114.112 204.734C114.112 204.734 114.795 204.56 115.986 204.226C121.344 202.737 136.989 198.041 146.69 191.604Z"
          fill="#FFD731"
        />
        <path
          d="M165.264 226.087C163.041 225.758 161.476 224.906 160.916 223.536C160.526 222.592 160.649 221.488 161.209 220.307C162.831 216.838 168.169 212.685 175.19 209.796C181.073 207.373 186.744 206.418 190.543 206.947C192.822 207.265 194.428 208.122 195.003 209.513C195.537 210.812 195.106 212.403 193.925 214.087L193.232 214.21C194.177 215.036 194.967 216.027 195.568 217.146L198.16 221.965H198.165C203.334 214.564 210.858 206.885 221.673 201.367C250.073 186.878 283.266 197.261 267.981 237.98C252.695 278.698 204.56 303.566 189.506 273.565C177.813 250.267 168.733 232.749 165.264 226.087Z"
          fill="#F5F1EB"
        />
        <path
          d="M162.364 31.1542L165.213 42.4771C166.06 45.8442 158.237 50.7101 147.741 53.3484C137.244 55.9917 128.051 55.4066 127.205 52.0395L124.725 42.2L123.612 37.7704C122.765 34.4033 130.587 29.5374 141.084 26.894C151.58 24.2558 160.778 24.8409 161.625 28.208L162.364 31.1542Z"
          fill="#FFD731"
        />
        <path
          d="M211.94 32.9999L213.084 37.5373L215.533 47.269C216.38 50.6361 208.552 55.502 198.061 58.1454C187.564 60.7836 178.366 60.1985 177.519 56.8314L173.932 42.5623C173.29 40.0061 177.648 36.5826 184.382 33.9238H184.387C186.517 33.082 188.883 32.3224 191.404 31.6859C201.9 29.0476 211.093 29.6328 211.94 32.9999Z"
          fill="#FFD731"
        />
        <path
          d="M120.124 58.4766L123.717 72.7457C124.558 76.1128 116.736 80.9787 106.24 83.6221C95.7482 86.2603 86.5502 85.6752 85.7033 82.3081L83.3012 72.756L82.1155 68.0389C81.2686 64.6718 89.091 59.806 99.5875 57.1626C101.861 56.5928 104.068 56.172 106.147 55.8999C113.672 54.9093 119.462 55.8383 120.124 58.4766Z"
          fill="#FFD731"
        />
        <path
          d="M17.4107 57.9091L21.8403 62.7698C22.3587 63.3395 22.7745 63.9657 23.0978 64.6227C24.6069 67.6973 23.9755 71.5212 21.3168 73.949C18.0831 76.8901 13.0838 76.654 10.1376 73.4254L8.78766 71.9421V71.9369L4.04497 66.7323C1.10388 63.5038 1.33999 58.4993 4.56851 55.5583C6.08268 54.1775 7.99207 53.4949 9.8912 53.4949C12.0418 53.4949 14.1822 54.3674 15.7477 56.0818L17.4107 57.9039V57.9091Z"
          fill="#FFD731"
        />
        <path
          d="M21.8363 62.775L17.4067 57.9142V57.9091L5.17531 25.2184C3.64061 21.1225 5.71939 16.5646 9.81021 15.035C13.9062 13.5003 18.4641 15.5791 19.9936 19.6699L30.444 47.5973L28.858 14.65C28.8528 14.5217 28.8477 14.3934 28.8477 14.2651C28.8477 10.0716 32.1429 6.57103 36.3826 6.36572C40.7455 6.16041 44.4513 9.52752 44.6618 13.8904L46.3505 48.9267L45.3342 48.9473C42.6189 48.86 39.837 49.1218 37.0961 49.6299C25.7886 51.7292 21.1896 58.7919 23.7046 64.3251L23.0938 64.6279C22.7705 63.9709 22.3547 63.3447 21.8363 62.775Z"
          fill="#FFD731"
        />
        <path
          d="M44.0198 120.151L22.2773 117.78L35.7817 107.812H35.7868C37.9888 111.661 40.7707 115.87 44.0198 120.151Z"
          fill="#FFD731"
        />
        <path
          d="M80.7761 87.2108L84.3691 101.48C85.1236 104.493 78.9437 108.707 70.1205 111.448C69.6791 111.586 68.4523 111.905 67.0716 112.243C60.9995 105.679 56.4314 97.964 53.0078 88.6377C53.0078 88.6377 54.137 88.1809 55.7436 87.2159C55.7436 87.2159 55.7436 87.2159 55.7487 87.2159C57.1756 86.7334 58.6744 86.292 60.2399 85.9019C62.6882 85.286 65.0647 84.8446 67.2769 84.5777C74.5706 83.6846 80.1243 84.6341 80.7761 87.2108Z"
          fill="#FFD731"
        />
        <path
          d="M131.101 92.0007L134.689 106.275C135.536 109.637 127.714 114.508 117.217 117.146C106.721 119.79 97.528 119.199 96.6811 115.837L93.0881 101.563C92.2412 98.2011 100.069 93.3301 110.56 90.6919C121.057 88.0485 130.255 88.6387 131.101 92.0007Z"
          fill="#FFD731"
        />
        <path
          d="M127.31 153.287L143.463 185.223L135.707 190.664L126.365 153.523L127.31 153.287Z"
          fill="#FFD731"
        />
        <path
          d="M232.101 135.089C235.853 136.218 240.078 138.425 241.782 142.726V142.732C245.118 149.923 242.223 157.945 237.408 163.807V163.812C238.055 175.494 237.886 184.199 224.689 181.191C224.689 181.191 222.754 186.658 214.727 186.658C206.699 186.658 204.302 176.151 204.302 176.151C204.302 176.151 198.656 175.879 193.954 168.606C189.376 161.533 190.926 155.415 191.013 155.091C191.018 155.081 192.404 151.077 192.492 150.826L192.497 150.816L239.082 118.12C238.897 124.787 237.065 131.044 232.101 135.089Z"
          fill="#FFD731"
        />
        <path
          d="M241.365 41.1002L257.487 105.198L239.081 118.118L192.496 150.813L192.491 150.824L168.346 167.767L170.343 171.293L190.54 206.951C186.742 206.422 181.07 207.377 175.188 209.799C168.166 212.689 162.828 216.841 161.206 220.311L157.346 212.684L146.691 191.609L143.462 185.229L127.309 153.292L126.365 153.529L135.707 190.669L37.6243 178.787L22.2773 117.779L44.0197 120.15C40.7707 115.869 37.9887 111.66 35.7868 107.811C33.3949 103.638 31.6754 99.8808 30.7669 96.8935C30.3563 95.559 30.0945 94.2655 30.0072 93.0336L30.0124 92.6076C21.2097 92.5255 10.5694 87.326 8.7832 71.9482L10.1331 73.4315C13.0793 76.66 18.0787 76.8962 21.3123 73.9551C23.9711 71.5273 24.6024 67.7034 23.0934 64.6288L23.7042 64.326C21.1891 58.7928 25.7881 51.7301 37.0956 49.6308C39.8365 49.1227 42.6185 48.8609 45.3337 48.9482C45.6725 48.9584 46.0061 48.9738 46.3449 48.9944C55.1117 49.5692 62.9751 53.9988 65.8392 65.8812C66.1164 67.0258 66.2857 68.1294 66.3576 69.1816C67.0916 78.9852 59.8646 84.7544 55.7481 87.2182C54.1416 88.1831 53.0072 88.64 53.0072 88.64C56.4308 97.9662 60.999 105.681 67.071 112.246C68.4518 111.907 69.6785 111.589 70.1199 111.45C78.9432 108.709 85.123 104.495 84.3685 101.482L80.7756 87.213C80.1237 84.6364 74.57 83.6868 67.2764 84.5799L83.3009 72.7591L85.703 82.3112C86.5499 85.6783 95.7479 86.2635 106.239 83.6252C116.736 80.9819 124.558 76.116 123.716 72.7489L120.123 58.4797C119.461 55.8415 113.672 54.9125 106.147 55.9031L124.722 42.1986L127.202 52.0381C128.048 55.4052 137.241 55.9903 147.738 53.347C158.234 50.7087 166.057 45.8428 165.21 42.4757L162.361 31.1528L184.381 33.9245C177.647 36.5833 173.289 40.0069 173.93 42.563L177.518 56.8321C178.365 60.1992 187.563 60.7844 198.06 58.1461C208.551 55.5027 216.378 50.6369 215.532 47.2698L213.083 37.538L241.365 41.1002ZM134.685 106.281C135.532 109.643 127.71 114.514 117.213 117.153C106.717 119.796 97.5238 119.206 96.6769 115.844L93.084 101.569C92.2371 98.2075 100.065 93.3365 110.556 90.6982C121.052 88.0548 130.25 88.6451 131.097 92.0071L134.685 106.281Z"
          fill="#FFD731"
        />
        <path
          d="M267.786 238.348C272.197 226.541 272.556 217.286 270.158 210.433C264.4 207.989 257.751 206.96 250.477 208.318C227.937 212.527 214.618 262.935 199.25 262.76C184.902 262.6 186.034 239.861 169.544 212.897C165.389 215.356 162.367 218.165 161.219 220.635C160.661 221.818 160.538 222.924 160.927 223.871C161.486 225.244 163.048 226.098 165.266 226.428C168.729 233.106 177.791 250.664 189.461 274.016C204.491 304.087 252.531 279.161 267.786 238.348Z"
          fill="#C6C6C6"
        />
        <path
          d="M148.642 262.227C141.73 262.305 132.347 263.837 119.649 265.71C100.208 268.579 84.5123 259.601 78.946 251.95C73.5896 244.588 69.8548 223.373 100.101 206.512C91.5622 208.018 79.0893 212.332 73.6305 224.631C64.9332 244.237 65.276 277.169 105.437 284.738C136.783 290.645 148.805 276.122 148.642 262.227Z"
          fill="#C6C6C6"
        />
        <path
          d="M144.732 218.567C148.295 216.794 151.914 214.773 155.369 212.504L148.356 198.224L144.727 190.835C142.835 192.128 140.713 193.353 138.488 194.498C149.761 194.039 152.513 211.955 144.732 218.567Z"
          fill="#DEB300"
        />
        <path
          d="M187.565 245.278C187.565 245.278 189.752 233.997 198.164 221.965C203.333 214.564 210.858 206.885 221.672 201.367C250.072 186.878 283.266 197.261 267.98 237.98C252.695 278.698 204.56 303.566 189.505 273.565C177.813 250.267 168.733 232.749 165.263 226.087C164.262 224.167 167.091 220.425 167.091 220.425"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />
        <path
          d="M189.33 211.921L190.783 212.609C191.676 213.025 192.497 213.569 193.231 214.211C194.175 215.037 194.966 216.028 195.566 217.147L198.158 221.966"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />
        <path
          d="M165.371 226.107C165.336 226.101 165.3 226.096 165.264 226.091C163.041 225.763 161.476 224.911 160.916 223.54C160.526 222.596 160.649 221.492 161.209 220.312C162.831 216.842 168.169 212.689 175.19 209.8C181.073 207.377 186.744 206.422 190.543 206.951C192.822 207.269 194.428 208.126 195.003 209.517C195.537 210.816 195.106 212.407 193.925 214.091"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />
        <path
          d="M190.543 206.953L170.346 171.295L168.349 167.769L161.363 155.435"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />
        <path
          d="M161.207 220.306L157.348 212.678L146.692 191.603L143.463 185.223L127.311 153.287"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />
        <path
          d="M114.117 204.734C114.117 204.734 114.8 204.56 115.991 204.226C121.349 202.737 136.994 198.041 146.695 191.604"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />
        <path
          d="M157.344 212.681C143.881 221.258 127.969 226.18 122.657 227.679C121.481 228.012 120.824 228.177 120.824 228.177"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />
        <path
          d="M120.826 228.177C118.752 228.772 115.565 224.004 113.712 217.531C111.859 211.059 112.039 205.326 114.112 204.735"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />
        <path
          d="M115.319 229.268C114.492 228.565 113.676 227.641 112.906 226.543"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />
        <path
          d="M122.661 227.679C122.04 229.28 121.08 230.373 119.817 230.733C118.416 231.133 116.851 230.563 115.326 229.265"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />
        <path
          d="M108.537 208.014C108.676 207.301 108.866 206.649 109.102 206.064C109.718 204.509 110.667 203.446 111.904 203.092C113.182 202.723 114.599 203.164 115.99 204.221"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />
        <path
          d="M89.1551 241.668C96.9005 238.856 104.358 237.229 111.236 236.731C127.379 235.56 140.308 240.626 146.129 251.246C154.429 266.388 145.96 292.226 105.667 284.697C65.3749 277.167 65.031 244.404 73.7568 224.9C82.4825 205.395 109.096 206.078 109.096 206.078"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />
        <path
          d="M105.83 231.23C102.503 228.674 99.4238 227.288 99.4238 227.288"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />
        <path
          d="M111.239 236.725C109.709 234.538 107.733 232.696 105.834 231.233"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />
        <path
          d="M115.326 229.268C115.105 229.345 110.101 231.074 105.835 231.234H105.83"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />
        <path
          d="M133.3 148.421C130.134 149.361 127.311 153.298 127.311 153.298"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />
        <path
          d="M237.41 163.801C242.225 157.94 245.12 149.917 241.783 142.726"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />
        <path
          d="M222.519 153.98C209.687 160.139 214.563 172.288 223.72 172.201C227.909 172.165 233.339 168.762 237.404 163.814"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />
        <path
          d="M237.408 163.8C238.055 175.487 237.886 184.192 224.689 181.185C224.689 181.185 222.754 186.651 214.727 186.651C206.699 186.651 204.302 176.144 204.302 176.144C204.302 176.144 198.656 175.872 193.954 168.599C189.376 161.526 190.926 155.408 191.013 155.084C191.018 155.074 192.404 151.071 192.492 150.819"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />
        <path
          d="M102.861 104.504C97.4664 104.699 93.6219 103.683 93.0881 101.563C92.2412 98.2011 100.069 93.3301 110.56 90.6919C121.057 88.0485 130.255 88.6387 131.101 92.0007C131.574 93.8742 129.361 96.2096 125.502 98.3705"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />
        <path
          d="M131.095 92.002L134.683 106.276C135.53 109.638 127.708 114.509 117.211 117.147C106.715 119.791 97.5219 119.201 96.675 115.839L93.082 101.564"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />
        <path
          d="M184.391 33.9238C186.521 33.082 188.887 32.3224 191.407 31.6859C201.904 29.0476 211.096 29.6328 211.943 32.9999C212.416 34.8733 210.203 37.2088 206.344 39.3645"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />
        <path
          d="M183.704 45.5062C178.31 45.7012 174.465 44.6849 173.932 42.5651C173.29 40.009 177.648 36.5854 184.382 33.9266"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />
        <path
          d="M211.94 33.0021L213.084 37.5394L215.533 47.2712C216.38 50.6383 208.552 55.5042 198.061 58.1476C187.564 60.7858 178.366 60.2007 177.519 56.8336L173.932 42.5644"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />
        <path
          d="M55.75 87.2159C57.1769 86.7334 58.6757 86.292 60.2412 85.9019C62.6895 85.286 65.066 84.8446 67.2782 84.5777C74.5719 83.6846 80.1256 84.6341 80.7774 87.2108C81.2496 89.0842 79.0374 91.4197 75.1776 93.5806"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />
        <path
          d="M80.7787 87.2101L84.3717 101.479C85.1262 104.492 78.9463 108.706 70.1231 111.447C69.6817 111.586 68.4549 111.904 67.0742 112.243"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />
        <path
          d="M91.8883 70.98C86.4938 71.1751 82.6493 70.1588 82.1155 68.0389C81.2686 64.6718 89.091 59.806 99.5875 57.1626C101.861 56.5928 104.068 56.172 106.147 55.8999C113.672 54.9093 119.462 55.8383 120.124 58.4766C120.596 60.35 118.384 62.6854 114.524 64.8412"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />
        <path
          d="M120.122 58.4766L123.714 72.7457C124.556 76.1128 116.734 80.9787 106.237 83.622C95.7459 86.2603 86.548 85.6752 85.7011 82.3081L83.299 72.7559L82.1133 68.0389"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />
        <path
          d="M133.384 40.7115C127.99 40.9065 124.145 39.8902 123.612 37.7704C122.765 34.4033 130.587 29.5374 141.084 26.894C151.58 24.2558 160.778 24.8409 161.625 28.208C162.092 30.0763 159.885 32.4118 156.025 34.5727"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />
        <path
          d="M161.627 28.2031L162.366 31.1493L165.214 42.4723C166.061 45.8394 158.239 50.7052 147.742 53.3435C137.246 55.9869 128.053 55.4017 127.206 52.0346L124.727 42.1951L123.613 37.7655"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />
        <path
          d="M168.346 167.765L192.49 150.822L192.495 150.812L239.081 118.116L257.487 105.197L241.365 41.0986L197.016 72.1413"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />
        <path
          d="M44.0198 120.15L22.2773 117.779L37.6244 178.787L135.707 190.669L143.462 185.229"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />
        <path
          d="M107.593 127.094L81.7754 124.276"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />
        <path
          d="M135.708 190.669L126.367 153.528L123.549 142.329"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />
        <path
          d="M213.082 37.5372L241.364 41.0994"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />
        <path
          d="M162.361 31.1528L184.381 33.9245H184.386"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />
        <path
          d="M106.146 55.8965L124.722 42.192"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />
        <path
          d="M67.2773 84.578L83.3019 72.7572"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />
        <path
          d="M22.2773 117.78L35.7817 107.812"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />
        <path
          d="M39.662 90.1802C37.4138 91.6944 33.8928 92.6542 30.0124 92.608C21.2097 92.5259 10.5694 87.3264 8.7832 71.9486"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />
        <path
          d="M50.874 69.3919C49.5036 65.4551 43.3442 64.4285 38.4681 67.2516C33.592 70.0746 27.7765 70.9318 24.2247 65.2857C24.0245 64.9726 23.8551 64.6493 23.7062 64.3259C21.1912 58.7928 25.7901 51.7301 37.0977 49.6307C39.8386 49.1226 42.6205 48.8608 45.3358 48.9481C45.6745 48.9584 46.0082 48.9737 46.3469 48.9943C55.1137 49.5691 62.9771 53.9987 65.8412 65.8811C66.1184 67.0257 66.2878 68.1293 66.3596 69.1815C67.0936 78.9851 59.8667 84.7544 55.7502 87.2181C55.745 87.2181 55.745 87.2181 55.745 87.2181C54.1385 88.183 53.0093 88.6399 53.0093 88.6399C56.4328 97.9661 61.001 105.681 67.0731 112.246C71.2306 116.742 76.0914 120.704 81.7734 124.272C84.3705 125.904 87.1422 127.454 90.0936 128.937"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />
        <path
          d="M30.0078 93.032C30.0951 94.2638 30.3568 95.5573 30.7675 96.8918C31.676 99.8791 33.3954 103.636 35.7873 107.809C37.9893 111.659 40.7713 115.868 44.0203 120.148C53.829 133.083 67.9031 146.7 83.3014 153.291"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />
        <path
          d="M17.4107 57.9091L21.8403 62.7698C22.3587 63.3395 22.7745 63.9657 23.0978 64.6227C24.6069 67.6973 23.9755 71.5212 21.3168 73.949C18.0831 76.8901 13.0838 76.654 10.1376 73.4254L8.78766 71.9421V71.9369L4.04497 66.7323C1.10388 63.5038 1.33999 58.4993 4.56851 55.5583C6.08268 54.1775 7.99207 53.4949 9.8912 53.4949C12.0418 53.4949 14.1822 54.3674 15.7477 56.0818L17.4107 57.9039"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />
        <path
          d="M46.3505 48.9267L44.6618 13.8904C44.4513 9.52752 40.7455 6.16041 36.3826 6.36572C32.1429 6.57103 28.8477 10.0716 28.8477 14.2651C28.8477 14.3934 28.8528 14.5217 28.858 14.65L30.444 47.5973L19.9936 19.6699C18.4641 15.5791 13.9062 13.5003 9.81021 15.035C5.71939 16.5646 3.64061 21.1225 5.17531 25.2184L17.4067 57.9091V57.9142"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />
        <path
          d="M241.781 142.734V142.728C240.077 138.427 235.853 136.22 232.101 135.091C228.457 133.992 225.254 133.905 225.254 133.905"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />
        <path
          d="M232.102 135.088C237.065 131.044 238.897 124.787 239.082 118.12C239.082 118.114 239.082 118.114 239.082 118.109"
          strokeWidth="3.96685"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#001821"
        />

        {/* Eyes + pie-cut pupils */}
        <g ref={eyesRef}>
          <ellipse
            cx="205.232"
            cy="43.9779"
            rx="22.2976"
            ry="37.7423"
            transform="rotate(-2.61133 205.232 43.9779)"
            fill="white"
          />
          <path
            d="M227.507 42.962C228.456 63.7849 219.254 81.12 206.952 81.681C194.65 82.2421 183.908 65.8166 182.958 44.9938C182.008 24.1709 191.211 6.83582 203.513 6.27476C215.815 5.7137 226.557 22.1391 227.507 42.962Z"
            strokeWidth="7.9337"
            stroke="#001821"
            mask={`url(#${maskRightEye})`}
          />
          <path
            ref={pupilRightRef}
            d="M210.311 43.398C209.731 39.0776 208.412 35.3075 206.604 32.7998C204.795 30.2922 202.621 29.2207 200.493 29.7876C198.366 30.3546 196.431 32.5208 195.055 35.8771C193.679 39.2334 192.957 43.5473 193.026 48.004C193.094 52.4608 193.948 56.7517 195.426 60.0663C196.904 63.3809 198.904 65.4896 201.048 65.9942C203.192 66.4988 205.332 65.3642 207.063 62.8049C208.795 60.2455 209.998 56.4386 210.445 52.1032L201.829 47.8754L210.311 43.398Z"
            fill="#001821"
          />
          <ellipse
            cx="164.642"
            cy="44.7669"
            rx="22.2976"
            ry="37.7423"
            transform="rotate(-2.61133 164.642 44.7669)"
            fill="white"
          />
          <path
            d="M186.917 43.7511C187.867 64.5739 178.664 81.909 166.362 82.4701C154.06 83.0311 143.318 66.6057 142.368 45.7828C141.418 24.96 150.621 7.62488 162.923 7.06382C175.225 6.50276 185.967 22.9282 186.917 43.7511Z"
            strokeWidth="7.9337"
            stroke="#001821"
            mask={`url(#${maskLeftEye})`}
          />
          <path
            ref={pupilLeftRef}
            d="M171.563 44.3593C170.983 40.0389 169.664 36.2688 167.855 33.7611C166.047 31.2535 163.873 30.182 161.745 30.7489C159.617 31.3159 157.683 33.4821 156.307 36.8384C154.931 40.1947 154.209 44.5086 154.278 48.9653C154.346 53.4221 155.2 57.713 156.678 61.0276C158.156 64.3422 160.156 66.4509 162.3 66.9555C164.444 67.4601 166.584 66.3255 168.315 63.7662C170.047 61.2068 171.25 57.3999 171.697 53.0645L163.081 48.8368L171.563 44.3593Z"
            fill="#001821"
          />
        </g>

        {/* Mouth + pink tongue */}
        <g ref={mouthRef}>
          <path d={MOUTH_CAVITY_PATH} fill="#001821" />
          <path
            d="M178.277 102.284C195.587 104.131 215.085 97.2441 215.085 97.2441C215.085 97.2441 210.539 130.745 176.153 128.286C148.644 126.319 144.647 102.135 146.096 89.4875C150.937 94.4052 160.967 100.436 178.277 102.284Z"
            strokeWidth="7.9337"
            stroke="#001821"
            mask={`url(#${maskMouthStroke})`}
          />
          <g mask={`url(#${maskMouthClip})`}>
            <path
              ref={tongueRef}
              d="M182.726 119.042C173.476 107.357 158.571 111.459 152.958 117.316C152.963 146.115 200.493 141.925 198.382 125.683C196.694 112.69 184.37 111.378 178.912 112.41C182.933 114.721 183.458 117.837 182.726 119.042Z"
              fill="#FFAEE7"
            />
          </g>
        </g>
      </g>
    </svg>
  )
}
