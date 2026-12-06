//Joanna - 2019 UIL A Packet - Solution
import java.io.File;
import java.io.FileNotFoundException;
import java.util.Scanner;

public class Joanna {

	public static void main(String[] args) throws FileNotFoundException {
		Scanner data = new Scanner(new File("joanna.dat"));
		int n = data.nextInt();
		for (int i = 1; i <= n; i++) {
			float hourlyRate = data.nextFloat();
			float hours = data.nextFloat();
			float laptopPrice = data.nextFloat();
			float accPrice = data.nextFloat();
			float taxRate = data.nextFloat();
			
			float weeklyGrossPay = Math.round(hourlyRate * hours * 100) / 100.0f;
			float weeklyNetPay = Math.round(weeklyGrossPay * (1.0f - 0.0765f) * 100) / 100.0f;
			float totalNetPay = weeklyNetPay * 10;
			float purchase = Math.round((laptopPrice + accPrice) * (1.0f + taxRate/100.0f)  * 100) / 100.0f;
			float funCash = totalNetPay - purchase;
			
			System.out.printf("Net Pay:  $%,8.2f\n", totalNetPay);
			System.out.printf("Purchase: $%,8.2f\n", purchase);
			System.out.printf("Fun Cash: $%,8.2f\n", funCash);
			System.out.println("*********");
		}
		data.close();
	}

}
