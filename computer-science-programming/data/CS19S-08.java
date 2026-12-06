//UIL State 2019 - Sample Solution
import static java.lang.System.out;
import java.util.*;
import java.io.*;
public class Mark {

	public static void main(String[] args) throws IOException{
		Scanner scan=new Scanner(new File("mark.dat"));
		/*
		 * 16 digits are evenly spaced around a circle.
		 * So, 360 divided by 16 = 22.5.
		 * Every 22.5 degrees map a hex digit to that location.
		 */
		Map<Double,String> m=new HashMap<Double,String>();
		m.put(0.0, "0");m.put(22.5, "1");m.put(45.0, "2");
		m.put(67.5, "3");m.put(90.0, "4");m.put(112.5, "5");
		m.put(135.0, "6");m.put(157.5, "7");m.put(180.0, "8");
		m.put(202.5, "9");m.put(225.0, "A");m.put(247.5, "B");
		m.put(270.0, "C");m.put(292.5, "D");m.put(315.0, "E");
		m.put(337.5, "F");
		double degrees=0.0;//Used to keep track of where the camera is pointing.
		String message="";//Used to build the messages.
		while(scan.hasNextDouble()) {
			/*
			 * All of the alpha numeric characters' ASCII values can
			 * be represented using a two digit hexadecimal number so
			 * we deal with the camera turns in pairs. Two digits at
			 * a time.
			 */
			degrees+=scan.nextDouble();//Location of first digit.
			if(degrees>=360)
				degrees-=360;//Takes care of wrap around in the counter clockwise direction.
			if(degrees<0)
				degrees+=360;//Takes care of wrap around in the clockwise direction.
			String hexString=m.get(degrees);//Get the hex digit for this location on the circle.
			degrees+=scan.nextDouble();//Location of second digit.
			if(degrees>=360)
				degrees-=360;
			if(degrees<0)
				degrees+=360;
			hexString+=m.get(degrees);
			char c=(char)Integer.parseInt(hexString, 16);//Convert the hexadecimal number to its corresponding character.
			if(c=='.'||c=='?'||c=='!')//End of a sentence and message.
				message+=c+"\n";//Go to the next line.
			else
				message+=c;//Add the correct character to the message string.
		}
		out.print(message);
	}
}
